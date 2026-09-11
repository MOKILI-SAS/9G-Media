export const RUBRICS = [
  { slug: 'recap-semaine', path: '/recapitulatif', navKey: 'nav.recap', shortKey: 'nav.recapShort' },
  { slug: 'tasizomo', path: '/tasizomo', navKey: 'nav.tasizomo', shortKey: 'nav.tasizomo' },
  { slug: 'ntoki-ya-kongo', path: '/ntoki-ya-kongo', navKey: 'nav.ntoki', shortKey: 'nav.ntokiShort' },
  { slug: 'sujet-weekend', path: '/sujet-du-week-end', navKey: 'nav.weekend', shortKey: 'nav.weekendShort' },
  { slug: 'decouverte', path: '/decouverte', navKey: 'nav.decouverte', shortKey: 'nav.decouverte' },
  { slug: 'portrait', path: '/portrait', navKey: 'nav.portrait', shortKey: 'nav.portrait' },
  { slug: 'plateau-jeunes', path: '/plateau-des-jeunes', navKey: 'nav.plateau', shortKey: 'nav.plateauShort' },
  { slug: 'articles', path: '/articles', navKey: 'nav.articles', shortKey: 'nav.articles' },
] as const

export type RubricSlug = (typeof RUBRICS)[number]['slug']

/** Barre principale : Accueil, Articles, puis le reste — sans Récapitulatif ni Week-end. */
export const HEADER_NAV = [
  { path: '/', navKey: 'nav.home', end: true },
  { path: '/articles', navKey: 'nav.articles' },
  { path: '/tasizomo', navKey: 'nav.tasizomo' },
  { path: '/ntoki-ya-kongo', navKey: 'nav.ntokiShort' },
  { path: '/decouverte', navKey: 'nav.decouverte' },
  { path: '/portrait', navKey: 'nav.portrait' },
  { path: '/plateau-des-jeunes', navKey: 'nav.plateauShort' },
  { path: '/services', navKey: 'nav.services' },
] as const

export const SOCIAL = [
  { href: 'https://web.facebook.com/9gmedias/', label: 'Facebook' },
  { href: 'https://www.instagram.com/9gmedias/', label: 'Instagram' },
  { href: 'https://www.tiktok.com/@9g.media', label: 'TikTok' },
] as const

export const SITE = {
  email: 'contact@9gmedias.cd',
  address: '24, Yongo, Birmanie, Kasavubu, Kinshasa – RDC',
  mokili: 'https://mokili.io',
} as const

export const COVER_TONES: Record<string, string> = {
  teal: 'from-teal to-teal-deep',
  forest: 'from-teal-deep to-ink',
  gold: 'from-amber-500 to-teal-deep',
  river: 'from-cyan-700 to-ink',
  earth: 'from-stone-600 to-teal-deep',
  sand: 'from-teal/80 to-stone-500',
  ink: 'from-ink to-teal-deep',
}
