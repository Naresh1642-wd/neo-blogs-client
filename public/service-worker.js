/* Neo Blogs service worker
 *
 * - App shell: network-first for page loads, falling back to the cached shell offline.
 * - Static files (hashed JS/CSS, images, fonts): cache-first / stale-while-revalidate.
 * - Public story data (GET /posts, /posts/:id, trending, tags, related): network-first,
 *   so stories opened recently still open offline. Drafts and anything personal
 *   (/user/*, /posts/mine, the "following" feed) are never cached.
 *
 * Bump VERSION to drop every cache on the next deploy.
 */
const VERSION = 'v2' // v2: new N logo and icons
const SHELL_CACHE = `neo-shell-${VERSION}`
const ASSET_CACHE = `neo-assets-${VERSION}`
const API_CACHE = `neo-api-${VERSION}`
const ALL_CACHES = [SHELL_CACHE, ASSET_CACHE, API_CACHE]

const SHELL_URLS = ['/', '/index.html', '/manifest.json', '/title-icon.png', '/icon-192.png']
const NETWORK_TIMEOUT_MS = 5000
const MAX_API_ENTRIES = 80
const MAX_ASSET_ENTRIES = 150

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      // addAll is all-or-nothing, so add one by one and tolerate a missing file
      .then((cache) => Promise.all(SHELL_URLS.map((u) => cache.add(u).catch(() => undefined))))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !ALL_CACHES.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      }
    )
  })
}

async function trimCache(name, max) {
  const cache = await caches.open(name)
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - max; i += 1) await cache.delete(keys[i])
}

function isPublicStoryRequest(url) {
  const path = url.pathname
  if (url.searchParams.get('feed') === 'following') return false
  return (
    path === '/posts' ||
    path === '/posts/' ||
    path === '/posts/trending' ||
    path === '/posts/tags' ||
    /^\/posts\/[a-f0-9]{24}(\/related)?$/i.test(path)
  )
}

// Network first; fall back to cache when offline or slow.
async function networkFirstApi(request) {
  const cache = await caches.open(API_CACHE)
  try {
    const response = await withTimeout(fetch(request), NETWORK_TIMEOUT_MS)
    if (response.ok) {
      // Never keep a draft or a not-yet-live story, even though only its author can load it.
      let cacheable = true
      try {
        const body = await response.clone().json()
        if (body && (body.status === 'draft' || body.status === 'scheduled')) cacheable = false
      } catch {
        cacheable = false
      }
      if (cacheable) {
        await cache.put(request, response.clone())
        trimCache(API_CACHE, MAX_API_ENTRIES)
      }
    }
    return response
  } catch (error) {
    const cached = await cache.match(request)
    if (cached) return cached
    throw error
  }
}

async function networkFirstNavigation(request) {
  const cache = await caches.open(SHELL_CACHE)
  try {
    const response = await withTimeout(fetch(request), NETWORK_TIMEOUT_MS)
    // Every route serves the same single-page shell, so one copy covers all pages.
    if (response.ok && response.type === 'basic') cache.put('/index.html', response.clone())
    return response
  } catch {
    return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error()
  }
}

async function staleWhileRevalidate(request, cacheName, max) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  const refresh = fetch(request)
    .then((response) => {
      // status 0 = opaque cross-origin image/font response, still fine to reuse
      if (response.ok || response.status === 0) {
        cache.put(request, response.clone())
        trimCache(cacheName, max)
      }
      return response
    })
    .catch(() => undefined)
  return cached || (await refresh) || Response.error()
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request))
    return
  }

  const sameOrigin = url.origin === self.location.origin

  // Cross-origin: public story data from the API (identified by path), fonts and cover images.
  if (!sameOrigin && isPublicStoryRequest(url)) {
    event.respondWith(networkFirstApi(request))
    return
  }
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com' ||
    url.hostname === 'res.cloudinary.com'
  ) {
    event.respondWith(staleWhileRevalidate(request, ASSET_CACHE, MAX_ASSET_ENTRIES))
    return
  }

  if (sameOrigin) {
    if (isPublicStoryRequest(url)) {
      event.respondWith(networkFirstApi(request))
      return
    }
    if (
      url.pathname.startsWith('/static/') ||
      /\.(?:png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname)
    ) {
      event.respondWith(staleWhileRevalidate(request, ASSET_CACHE, MAX_ASSET_ENTRIES))
    }
  }
})
