import { useEffect } from 'react'

const CANONICAL_HOST = 'https://9gmedia.com'

export interface PageSeoOptions {
  title: string
  description: string
  path?: string
  imageUrl?: string
  type?: 'website' | 'article'
  publishedAt?: string | null
  author?: string
  jsonLd?: Record<string, unknown> | null
}

function setMetaTag(attr: 'name' | 'property', key: string, value: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

export function usePageSeo(options: PageSeoOptions) {
  const {
    title,
    description,
    path = typeof window !== 'undefined' ? window.location.pathname : '/',
    imageUrl = `${CANONICAL_HOST}/brand/logo-9g.png`,
    type = 'website',
    publishedAt,
    author,
    jsonLd,
  } = options

  useEffect(() => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`
    const canonicalUrl = `${CANONICAL_HOST}${cleanPath === '/' ? '/' : cleanPath}`
    const absoluteImage = imageUrl.startsWith('http')
      ? imageUrl
      : `${CANONICAL_HOST}${imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`}`

    document.title = title
    setCanonical(canonicalUrl)

    setMetaTag('name', 'description', description)
    setMetaTag('property', 'og:type', type)
    setMetaTag('property', 'og:title', title)
    setMetaTag('property', 'og:description', description)
    setMetaTag('property', 'og:url', canonicalUrl)
    setMetaTag('property', 'og:image', absoluteImage)

    setMetaTag('name', 'twitter:title', title)
    setMetaTag('name', 'twitter:description', description)
    setMetaTag('name', 'twitter:url', canonicalUrl)
    setMetaTag('name', 'twitter:image', absoluteImage)

    if (type === 'article' && publishedAt) {
      setMetaTag('property', 'article:published_time', publishedAt)
    }
    if (type === 'article' && author) {
      setMetaTag('property', 'article:author', author)
    }

    const scriptId = 'nineg-dynamic-jsonld'
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null
    if (jsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement('script')
        scriptEl.id = scriptId
        scriptEl.type = 'application/ld+json'
        document.head.appendChild(scriptEl)
      }
      scriptEl.textContent = JSON.stringify(jsonLd)
    } else if (scriptEl) {
      scriptEl.remove()
    }
  }, [title, description, path, imageUrl, type, publishedAt, author, jsonLd])
}
