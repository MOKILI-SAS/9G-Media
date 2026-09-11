import type { NewsDto, ServiceDto } from '../types/api'
import rawCatalog from '../../../../backend/data/catalog.json'

type Lang = 'fr' | 'en'

interface CatalogService {
  id: string
  slug: string
  category: string
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  descriptionFr: string
  descriptionEn: string
  audienceFr: string
  audienceEn: string
  outcomesFr: string
  outcomesEn: string
  isActive: boolean
  ctaLabelFr: string
  ctaLabelEn: string
}

export interface CatalogNews {
  id: string
  slug: string
  rubric: string
  type: string
  format: string
  titleFr: string
  titleEn: string
  excerptFr: string
  excerptEn: string
  bodyFr: string
  bodyEn: string
  authorFr: string
  authorEn: string
  coverTone: string
  isFeatured: boolean
  isPublished: boolean
  publishedAt: string
  youtubeUrl?: string
  imageUrl?: string
}

const catalog = rawCatalog as unknown as { services: CatalogService[]; news: CatalogNews[] }

function pick(lang: Lang, fr: string, en: string): string {
  if (lang === 'en' && en.trim()) return en
  return fr
}

export function presentService(s: CatalogService, lang: Lang): ServiceDto {
  return {
    id: s.id,
    slug: s.slug,
    category: s.category,
    isActive: s.isActive,
    title: pick(lang, s.titleFr, s.titleEn),
    summary: pick(lang, s.summaryFr, s.summaryEn),
    description: pick(lang, s.descriptionFr, s.descriptionEn),
    audience: pick(lang, s.audienceFr, s.audienceEn),
    outcomes: pick(lang, s.outcomesFr, s.outcomesEn),
    ctaLabel: pick(lang, s.ctaLabelFr, s.ctaLabelEn),
    i18n: {
      fr: {
        title: s.titleFr,
        summary: s.summaryFr,
        description: s.descriptionFr,
        audience: s.audienceFr,
        outcomes: s.outcomesFr,
        ctaLabel: s.ctaLabelFr,
      },
      en: {
        title: s.titleEn,
        summary: s.summaryEn,
        description: s.descriptionEn,
        audience: s.audienceEn,
        outcomes: s.outcomesEn,
        ctaLabel: s.ctaLabelEn,
      },
    },
  }
}

export function presentNews(n: CatalogNews, lang: Lang): NewsDto {
  return {
    id: n.id,
    slug: n.slug,
    rubric: n.rubric,
    type: n.type as NewsDto['type'],
    format: n.format,
    author: pick(lang, n.authorFr, n.authorEn),
    coverTone: n.coverTone,
    isFeatured: n.isFeatured,
    publishedAt: n.publishedAt,
    title: pick(lang, n.titleFr, n.titleEn),
    excerpt: pick(lang, n.excerptFr, n.excerptEn),
    body: pick(lang, n.bodyFr, n.bodyEn),
    youtubeUrl: n.youtubeUrl,
    imageUrl: n.imageUrl,
    i18n: {
      fr: { title: n.titleFr, excerpt: n.excerptFr, body: n.bodyFr },
      en: { title: n.titleEn, excerpt: n.excerptEn, body: n.bodyEn },
    },
  }
}

export function listServices(lang: Lang): ServiceDto[] {
  return catalog.services.filter((s) => s.isActive).map((s) => presentService(s, lang))
}

export function getService(slug: string, lang: Lang): ServiceDto | null {
  const row = catalog.services.find((s) => s.slug === slug && s.isActive)
  return row ? presentService(row, lang) : null
}

function getStoredNews(): CatalogNews[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem('9g_custom_articles')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function listNews(lang: Lang, params?: { type?: 'story' | 'breaking'; rubric?: string }): NewsDto[] {
  const stored = getStoredNews()
  const combined = [...stored, ...catalog.news]

  return combined
    .filter((n) => n.isPublished)
    .filter((n) => (params?.type ? n.type === params.type : true))
    .filter((n) => {
      if (!params?.rubric) return true
      if (params.rubric === 'documentaire' || params.rubric === 'decouverte') {
        return n.rubric === 'documentaire' || n.rubric === 'decouverte'
      }
      return n.rubric === params.rubric
    })
    .slice()
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
    .map((n) => presentNews(n, lang))
}

export function getNews(slug: string, lang: Lang): NewsDto | null {
  const stored = getStoredNews()
  const combined = [...stored, ...catalog.news]
  const row = combined.find((n) => n.slug === slug && n.isPublished)
  return row ? presentNews(row, lang) : null
}
