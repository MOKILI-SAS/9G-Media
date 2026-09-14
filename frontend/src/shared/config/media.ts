export const EDITORIAL_PHOTOS = {
  // Information Panafricaine & Journalisme
  info: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1920&q=85', // Régie info & journalisme africain
  camera: '/equipe/guylain-muanda.jpeg', // Opérateur de prise de vue 9G MÉDIA Kinshasa
  studio: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=1920&q=85', // Plateau d'enregistrement 9G MÉDIA

  // Culture & Arts Africains
  culture: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1920&q=85', // Fête culturelle et éclat traditionnel
  art: 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1920&q=85', // Masque & sculpture d'art africain contemporain
  sand: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1920&q=85', // Textile et artisanat traditionnel
  music: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1920&q=85', // Musique, concert et rumba live

  // Tourisme & Paysages Grandioses d'Afrique
  tourism: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1920&q=85', // Savane et trésors naturels africains
  river: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=85', // Fleuve Congo au crépuscule
  city: 'https://images.unsplash.com/photo-1523805009345-7448845a9b73?auto=format&fit=crop&w=1920&q=85', // Kinshasa et vie urbaine africaine

  // Visages, Portraits & Relève
  youth: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=1920&q=85', // Jeune entrepreneur et créateur africain
  portrait: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1920&q=85', // Leader féminine et voix africaine
  community: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1920&q=85', // Jeunesse et communauté panafricaine unie

  // Legacy tone aliases
  teal: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1920&q=85',
  forest: 'https://images.unsplash.com/photo-1523805009345-7448845a9b73?auto=format&fit=crop&w=1920&q=85',
  gold: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=1920&q=85',
  earth: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1920&q=85',
  ink: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1920&q=85',
} as const

export const HERO_PHOTOS = {
  main: EDITORIAL_PHOTOS.info,
  studio: EDITORIAL_PHOTOS.studio,
  portrait: EDITORIAL_PHOTOS.portrait,
} as const

export interface HeroSlideItem {
  src: string
  title: string
  subtitle: string
  ctaText: string
  ctaLink: string
  captionKey: string
}

export const HERO_ROTATING_SLIDES: HeroSlideItem[] = [
  {
    src: '/hero/hero-1.jpg',
    title: '🎤 “Bienvenue sur 9G MÉDIA — Le plus grand média en ligne.”',
    subtitle: 'Kinshasa · Panafricain · Diaspora · Culture',
    ctaText: 'REGARDER MAINTENANT !',
    ctaLink: '/emissions',
    captionKey: 'hero.slides.info',
  },
  {
    src: '/hero/hero-2.jpeg',
    title: '“Un nouveau souffle pour l’information, la culture et la voix du peuple congolais.”',
    subtitle: 'Authenticité · Découverte · Vérité du terrain',
    ctaText: 'DÉCOUVRIR LES ÉMISSIONS',
    ctaLink: '/emissions',
    captionKey: 'hero.slides.culture',
  },
  {
    src: '/hero/hero-3.jpeg',
    title: '“9G Média, c’est plus qu’un média !”',
    subtitle: 'Plateau des Jeunes · Créateurs · Rumba & Événements',
    ctaText: 'LIRE NOS ARTICLES',
    ctaLink: '/articles',
    captionKey: 'hero.slides.tourism',
  },
  {
    src: '/hero/hero-4.jpeg',
    title: '“Vous suivez 9G Média… Le plus grand média en ligne.”',
    subtitle: 'L’Afrique en marche · Reportages exclusifs · Entrepreneuriat',
    ctaText: 'VOIR LES DOCUMENTAIRES',
    ctaLink: '/documentaire',
    captionKey: 'hero.slides.river',
  },
  {
    src: '/hero/hero-5.jpeg',
    title: '“9G Média — Branché, rapide, connecté ! C’est ici que ça se passe.”',
    subtitle: 'Kinshasa vibre avec vous · 24/7 sur le web',
    ctaText: 'NOS SERVICES & RÉGIE',
    ctaLink: '/services',
    captionKey: 'hero.slides.studio',
  },
]

export const HERO_SLIDES = HERO_ROTATING_SLIDES


export function photoForTone(tone?: string): string {
  if (tone && tone in EDITORIAL_PHOTOS) {
    return EDITORIAL_PHOTOS[tone as keyof typeof EDITORIAL_PHOTOS]
  }
  return EDITORIAL_PHOTOS.info
}
