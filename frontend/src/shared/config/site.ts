export const RUBRICS = [
  { slug: 'recap-semaine', path: '/recapitulatif', navKey: 'nav.recap', shortKey: 'nav.recapShort' },
  { slug: 'tasizomo', path: '/tasizomo', navKey: 'nav.tasizomo', shortKey: 'nav.tasizomo' },
  { slug: 'ntoki-ya-kongo', path: '/ntoki-ya-kongo', navKey: 'nav.ntoki', shortKey: 'nav.ntokiShort' },
  { slug: 'sujet-weekend', path: '/sujet-du-week-end', navKey: 'nav.weekend', shortKey: 'nav.weekendShort' },
  { slug: 'documentaire', path: '/documentaire', navKey: 'nav.documentaire', shortKey: 'nav.documentaire' },
  { slug: 'decouverte', path: '/decouverte', navKey: 'nav.documentaire', shortKey: 'nav.documentaire' },
  { slug: 'portrait', path: '/portrait', navKey: 'nav.portrait', shortKey: 'nav.portrait' },
  { slug: 'plateau-jeunes', path: '/plateau-des-jeunes', navKey: 'nav.plateau', shortKey: 'nav.plateauShort' },
  { slug: 'emissions', path: '/emissions', navKey: 'nav.emissions', shortKey: 'nav.emissions' },
  { slug: 'articles', path: '/articles', navKey: 'nav.articles', shortKey: 'nav.articles' },
] as const

export type RubricSlug = (typeof RUBRICS)[number]['slug']

/** Barre principale : Accueil, Articles, Émissions, Documentaire, Portrait, Services, Équipe */
export const HEADER_NAV = [
  { path: '/', navKey: 'nav.home', end: true },
  { path: '/articles', navKey: 'nav.articles' },
  { path: '/emissions', navKey: 'nav.emissions' },
  { path: '/documentaire', navKey: 'nav.documentaire' },
  { path: '/portrait', navKey: 'nav.portrait' },
  { path: '/services', navKey: 'nav.services' },
  { path: '/equipe', navKey: 'nav.equipe' },
] as const

export const SOCIAL = [
  { href: 'https://web.facebook.com/9gmedias/', label: 'Facebook' },
  { href: 'https://www.instagram.com/9gmedias/', label: 'Instagram' },
  { href: 'https://www.tiktok.com/@9g.media', label: 'TikTok' },
] as const

export const SITE = {
  domain: 'https://9gmedia.com',
  email: 'contact@9gmedias.cd',
  phone: '+243 814 231 661',
  phoneDisplay: '0814 231 661',
  whatsappNumber: '243814231661',
  whatsappUrl: 'https://wa.me/243814231661',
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
