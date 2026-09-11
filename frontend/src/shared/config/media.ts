export const EDITORIAL_PHOTOS = {
  teal: 'https://images.unsplash.com/photo-1577948003101-3c0b8400c0a6?auto=format&fit=crop&w=1600&q=80', // African media studio / journalist
  forest: 'https://images.unsplash.com/photo-1523805009345-7448845a9b73?auto=format&fit=crop&w=1800&q=80', // Kinshasa city / African street
  gold: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=1600&q=80', // African youth entrepreneur / portrait
  river: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1600&q=80', // Congo river / nature
  earth: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80', // African community / diaspora
  sand: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80', // Cultural art / Ntoki ya Kongo
  ink: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1600&q=80', // African woman leader / portrait
  camera: 'https://images.unsplash.com/photo-1492693422561-0c7769892fe5?auto=format&fit=crop&w=1800&q=80', // Broadcast camera in studio
  studio: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=1600&q=80', // Professional TV set / podcast
  youth: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1600&q=80', // African youth talent / Plateau des jeunes
} as const

export const HERO_PHOTOS = {
  main: EDITORIAL_PHOTOS.forest,
  studio: EDITORIAL_PHOTOS.studio,
  portrait: EDITORIAL_PHOTOS.ink,
} as const

export const HERO_SLIDES = [
  { src: EDITORIAL_PHOTOS.forest, captionKey: 'hero.slides.city' },
  { src: EDITORIAL_PHOTOS.camera, captionKey: 'hero.slides.camera' },
  { src: EDITORIAL_PHOTOS.studio, captionKey: 'hero.slides.studio' },
  { src: EDITORIAL_PHOTOS.youth, captionKey: 'hero.slides.youth' },
  { src: EDITORIAL_PHOTOS.ink, captionKey: 'hero.slides.faces' },
  { src: EDITORIAL_PHOTOS.sand, captionKey: 'hero.slides.street' },
] as const

export function photoForTone(tone?: string): string {
  if (tone && tone in EDITORIAL_PHOTOS) {
    return EDITORIAL_PHOTOS[tone as keyof typeof EDITORIAL_PHOTOS]
  }
  return EDITORIAL_PHOTOS.teal
}
