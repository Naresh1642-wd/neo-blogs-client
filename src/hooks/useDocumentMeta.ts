import { useEffect } from 'react'

interface MetaOptions {
  title?: string
  description?: string
  image?: string
  /** Defaults to the current location. */
  url?: string
  type?: 'website' | 'article'
}

const SITE = 'Neo Blogs'
const DEFAULT_TITLE = 'Neo Blogs'
const DEFAULT_DESCRIPTION =
  'Neo Blogs — A modern publishing platform for ideas, stories, and perspectives.'

function setMeta(attr: 'name' | 'property', key: string, content: string | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!content) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href: string | undefined) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!href) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Sets the tab title and description / Open Graph / Twitter tags for a page and
 * restores the site defaults on unmount. Search engines that run JavaScript read
 * these; link-preview bots do not (the API's /share/:id route covers those).
 */
export function useDocumentMeta({
  title,
  description,
  image,
  url,
  type = 'website',
}: MetaOptions) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE}` : DEFAULT_TITLE
    const desc = description || DEFAULT_DESCRIPTION
    const pageUrl = url ?? window.location.href

    document.title = fullTitle
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', pageUrl)
    setMeta('property', 'og:image', image)
    setMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', image)
    setCanonical(pageUrl)

    return () => {
      document.title = DEFAULT_TITLE
      setMeta('name', 'description', DEFAULT_DESCRIPTION)
      ;['og:title', 'og:description', 'og:type', 'og:url', 'og:image'].forEach((k) =>
        setMeta('property', k, undefined)
      )
      ;['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'].forEach(
        (k) => setMeta('name', k, undefined)
      )
      setCanonical(undefined)
    }
  }, [title, description, image, url, type])
}
