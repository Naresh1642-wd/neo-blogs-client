import { useEffect } from 'react'

import { APP_NAME, DEFAULT_META_DESCRIPTION } from '../constants/app'

interface MetaOptions {
  title?: string
  description?: string
  image?: string
  url?: string
  type?: 'website' | 'article'
}

const OG_META_KEYS = ['og:title', 'og:description', 'og:type', 'og:url', 'og:image'] as const
const TWITTER_META_KEYS = ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'] as const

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

export function useDocumentMeta({
  title,
  description,
  image,
  url,
  type = 'website',
}: MetaOptions) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${APP_NAME}` : APP_NAME
    const desc = description || DEFAULT_META_DESCRIPTION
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
      document.title = APP_NAME
      setMeta('name', 'description', DEFAULT_META_DESCRIPTION)
      OG_META_KEYS.forEach((k) => setMeta('property', k, undefined))
      TWITTER_META_KEYS.forEach((k) => setMeta('name', k, undefined))
      setCanonical(undefined)
    }
  }, [title, description, image, url, type])
}
