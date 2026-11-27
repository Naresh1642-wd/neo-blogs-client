/**
 * Registers the offline-capable service worker. Production builds only: in
 * development a service worker caches stale code and makes debugging confusing.
 */
export function registerServiceWorker(): void {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${process.env.PUBLIC_URL || ''}/service-worker.js`)
      .catch(() => {
        // Offline support is an enhancement; the app works fine without it.
      })
  })
}
