import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NewsRecord, ServiceRecord, TeamMemberRecord } from './storeTypes.js'

const here = path.dirname(fileURLToPath(import.meta.url))
export const dataDir = path.resolve(here, '../../data')
export const catalogPath = path.join(dataDir, 'catalog.json')

export const DEFAULT_AVATARS = [
  '/equipe/dede-tshibangu.jpeg',
  '/equipe/leonardo-mbuyamba.jpeg',
  '/equipe/dharima-isaiah.jpeg',
  '/equipe/guylain-muanda.jpeg',
  '/equipe/wilson-madaumba.jpeg',
]

export function loadCatalog(): { services: ServiceRecord[]; news: NewsRecord[] } {
  return JSON.parse(readFileSync(catalogPath, 'utf8')) as {
    services: ServiceRecord[]
    news: NewsRecord[]
  }
}

export function defaultTeamMembers(nowIso: string): TeamMemberRecord[] {
  return [
    {
      id: 'tm-dede',
      name: 'Dédé Tshibangu',
      role: 'Rédacteur en chef, Journaliste - Reporter, Présentateur & Animateur',
      photoUrl: '/equipe/dede-tshibangu.jpeg',
      bio: 'Pilote la ligne éditoriale, présente les émissions phares de 9G MÉDIA et réalise les grands reportages de terrain.',
      sortOrder: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tm-leonardo',
      name: 'Leonardo Mbuyamba',
      role: 'Réalisateur, Graphiste, Photographe & Animateur',
      photoUrl: '/equipe/leonardo-mbuyamba.jpeg',
      bio: 'Supervise la création visuelle, la réalisation de plateau TV et l’habillage graphique de toutes nos émissions.',
      sortOrder: 2,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tm-dharima',
      name: 'Dharima Isaiah',
      role: 'Designer, Graphiste, Photographe',
      photoUrl: '/equipe/dharima-isaiah.jpeg',
      bio: 'Conçoit les éléments de marque, les chartes visuelles et produit les reportages photo pour le média.',
      sortOrder: 3,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tm-guylain',
      name: 'Guylain Muanda',
      role: 'Opérateur de prise de vue',
      photoUrl: '/equipe/guylain-muanda.jpeg',
      bio: 'Captures d’images haute définition sur le terrain et en studio pour l’ensemble des productions de la rédaction.',
      sortOrder: 4,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tm-monyanyo',
      name: 'Monyanyo Mabwa',
      role: 'Développeur Web',
      photoUrl: '/equipe/monyanyo-mabwa.jpeg',
      bio: 'Développe et maintient l’infrastructure digitale, la plateforme web 9G MÉDIA et l’Espace Administration CMS.',
      sortOrder: 5,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tm-wilson',
      name: 'Wilson Madaumba',
      role: 'Community Manager',
      photoUrl: '/equipe/wilson-madaumba.jpeg',
      bio: 'Gère la distribution sociale (Facebook, Instagram, TikTok) et anime la communauté de la rédaction et de la diaspora.',
      sortOrder: 6,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ]
}
