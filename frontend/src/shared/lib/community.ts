export interface UserProfile {
  id: string
  name: string
  email: string
  avatar: string
  role?: 'member' | 'journalist' | 'admin'
  joinedAt: string
}

export interface CommentItem {
  id: string
  articleId: string
  authorName: string
  authorEmail: string
  authorAvatar: string
  content: string
  createdAt: string
  likes: number
}

export interface SubscriberItem {
  id: string
  email: string
  subscribedAt: string
  source: string
  status: 'active' | 'unsubscribed'
}

export interface NewsletterCampaign {
  id: string
  subject: string
  previewText: string
  template: string
  body: string
  sentAt: string
  recipientsCount: number
}

const USER_KEY = '9g_current_user'
const LIKES_KEY = '9g_article_likes'
const COMMENTS_KEY = '9g_article_comments'
const SUBSCRIBERS_KEY = '9g_newsletter_subscribers'
const CAMPAIGNS_KEY = '9g_newsletter_campaigns'

// Default seed subscribers
const SEED_SUBSCRIBERS: SubscriberItem[] = [
  { id: 'sub-1', email: 'diaspora.paris@mokili.io', subscribedAt: '2026-08-01T10:15:00Z', source: 'Pied de page', status: 'active' },
  { id: 'sub-2', email: 'contact.kinshasa@gmail.com', subscribedAt: '2026-08-04T14:20:00Z', source: 'Modal d’accueil', status: 'active' },
  { id: 'sub-3', email: 'invest.rdc@africa-growth.com', subscribedAt: '2026-08-11T09:00:00Z', source: 'Page Documentaire', status: 'active' },
  { id: 'sub-4', email: 'redaction@jeunesse-kongo.org', subscribedAt: '2026-08-18T16:45:00Z', source: 'Plateau des jeunes', status: 'active' },
  { id: 'sub-5', email: 'culture.bruxelles@skynet.be', subscribedAt: '2026-08-22T11:30:00Z', source: 'Page Portrait', status: 'active' },
]

// Seed initial comments for sample articles
const SEED_COMMENTS: Record<string, CommentItem[]> = {
  'portrait-amina-retour-kinshasa': [
    {
      id: 'comm-1',
      articleId: 'portrait-amina-retour-kinshasa',
      authorName: 'Cedric Kalonji',
      authorEmail: 'cedric.k@yahoo.fr',
      authorAvatar: 'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=120&q=80',
      content: 'Ce parcours est une immense source d’inspiration pour la diaspora. Bravo à 9G MÉDIA pour ce cadrage sans sensationnalisme.',
      createdAt: '2026-08-15T14:30:00Z',
      likes: 12,
    },
    {
      id: 'comm-2',
      articleId: 'portrait-amina-retour-kinshasa',
      authorName: 'Grace Mputu',
      authorEmail: 'grace.mputu@gmail.com',
      authorAvatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=120&q=80',
      content: 'Exactement la réalité du terrain à Kinshasa : la rigueur avant les paillettes.',
      createdAt: '2026-08-16T09:12:00Z',
      likes: 8,
    },
  ],
  'decouverte-kasavubu-atelier-image': [
    {
      id: 'comm-3',
      articleId: 'decouverte-kasavubu-atelier-image',
      authorName: 'Didier Tshibangu',
      authorEmail: 'didier.t@hotmail.com',
      authorAvatar: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&w=120&q=80',
      content: 'Kasavubu est le cœur battant de la créativité kinois. Excellent reportage vidéo !',
      createdAt: '2026-08-12T17:40:00Z',
      likes: 15,
    },
  ],
}

const AFRICAN_AVATARS = [
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=120&q=80',
]

/* =========================================================================
   USER AUTHENTICATION (LocalStorage)
   ========================================================================= */

export function getCurrentUser(): UserProfile | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as UserProfile) : null
  } catch {
    return null
  }
}

export function setCurrentUser(user: UserProfile | null): void {
  if (typeof localStorage === 'undefined') return
  if (!user) {
    localStorage.removeItem(USER_KEY)
  } else {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
  window.dispatchEvent(new Event('9g_auth_change'))
}

export function loginOrRegister(name: string, email: string): UserProfile {
  const existing = getCurrentUser()
  if (existing && existing.email.toLowerCase() === email.toLowerCase()) {
    return existing
  }
  const randomAvatar = AFRICAN_AVATARS[Math.floor(Math.random() * AFRICAN_AVATARS.length)] || AFRICAN_AVATARS[0] || ''
  const newUser: UserProfile = {
    id: `u-${Date.now()}`,
    name: name.trim() || (email.split('@')[0] ?? 'Lecteur'),
    email: email.trim().toLowerCase(),
    avatar: randomAvatar,
    role: 'member',
    joinedAt: new Date().toISOString(),
  }
  setCurrentUser(newUser)
  return newUser
}

export function logout(): void {
  setCurrentUser(null)
}

/* =========================================================================
   LIKES (LocalStorage)
   ========================================================================= */

interface LikesData {
  counts: Record<string, number>
  userLiked: Record<string, boolean> // articleId -> true
}

function getLikesData(): LikesData {
  if (typeof localStorage === 'undefined') return { counts: {}, userLiked: {} }
  try {
    const raw = localStorage.getItem(LIKES_KEY)
    if (raw) return JSON.parse(raw) as LikesData
  } catch {}
  return {
    counts: {
      'portrait-amina-retour-kinshasa': 48,
      'decouverte-kasavubu-atelier-image': 62,
      'plateau-jeunes-casting-aout': 34,
      'tasizomo-parler-vrai-investissement': 51,
      'ntoki-ya-kongo-fleuve-deux-capitales': 43,
    },
    userLiked: {},
  }
}

function saveLikesData(data: LikesData): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(LIKES_KEY, JSON.stringify(data))
}

export function getArticleLikes(articleId: string): { count: number; isLiked: boolean } {
  const data = getLikesData()
  const count = data.counts[articleId] ?? 12
  const isLiked = Boolean(data.userLiked[articleId])
  return { count, isLiked }
}

export function toggleArticleLike(articleId: string): { count: number; isLiked: boolean } {
  const data = getLikesData()
  const currentCount = data.counts[articleId] ?? 12
  const currentlyLiked = Boolean(data.userLiked[articleId])

  if (currentlyLiked) {
    data.counts[articleId] = Math.max(0, currentCount - 1)
    delete data.userLiked[articleId]
  } else {
    data.counts[articleId] = currentCount + 1
    data.userLiked[articleId] = true
  }

  saveLikesData(data)
  return { count: data.counts[articleId], isLiked: !currentlyLiked }
}

/* =========================================================================
   ARTICLE VIEWS (LocalStorage)
   ========================================================================= */

const VIEWS_KEY = '9g_article_views'

function getDeterministicInitialViews(slug: string): number {
  let hash = 42
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) % 900
  }
  return 85 + Math.abs(hash % 380)
}

export function getArticleViews(slug: string): number {
  if (typeof localStorage === 'undefined') return getDeterministicInitialViews(slug)
  try {
    const raw = localStorage.getItem(VIEWS_KEY)
    const map = raw ? JSON.parse(raw) : {}
    return map[slug] ?? getDeterministicInitialViews(slug)
  } catch {
    return getDeterministicInitialViews(slug)
  }
}

export function incrementArticleViews(slug: string): number {
  if (typeof localStorage === 'undefined') return getDeterministicInitialViews(slug)
  try {
    const raw = localStorage.getItem(VIEWS_KEY)
    const map = raw ? JSON.parse(raw) : {}
    const current = map[slug] ?? getDeterministicInitialViews(slug)
    const next = current + 1
    map[slug] = next
    localStorage.setItem(VIEWS_KEY, JSON.stringify(map))
    return next
  } catch {
    return getDeterministicInitialViews(slug) + 1
  }
}

/* =========================================================================
   COMMENTS (LocalStorage)
   ========================================================================= */

function getAllComments(): Record<string, CommentItem[]> {
  if (typeof localStorage === 'undefined') return SEED_COMMENTS
  try {
    const raw = localStorage.getItem(COMMENTS_KEY)
    if (raw) return JSON.parse(raw) as Record<string, CommentItem[]>
  } catch {}
  return SEED_COMMENTS
}

export function getArticleComments(articleId: string): CommentItem[] {
  const all = getAllComments()
  return all[articleId] ?? SEED_COMMENTS[articleId] ?? []
}

export function addArticleComment(articleId: string, content: string, user: UserProfile): CommentItem {
  const all = getAllComments()
  const list = all[articleId] ? [...all[articleId]] : SEED_COMMENTS[articleId] ? [...SEED_COMMENTS[articleId]] : []

  const newComment: CommentItem = {
    id: `comm-${Date.now()}`,
    articleId,
    authorName: user.name,
    authorEmail: user.email,
    authorAvatar: user.avatar,
    content: content.trim(),
    createdAt: new Date().toISOString(),
    likes: 0,
  }

  list.unshift(newComment)
  all[articleId] = list

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(all))
  }

  return newComment
}

/* =========================================================================
   SUBSCRIBERS & NEWSLETTER (LocalStorage)
   ========================================================================= */

export function getSubscribers(): SubscriberItem[] {
  if (typeof localStorage === 'undefined') return SEED_SUBSCRIBERS
  try {
    const raw = localStorage.getItem(SUBSCRIBERS_KEY)
    if (raw) return JSON.parse(raw) as SubscriberItem[]
  } catch {}
  return SEED_SUBSCRIBERS
}

export function saveSubscribers(list: SubscriberItem[]): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(list))
}

export function addSubscriber(email: string, source = 'Site Web'): { success: boolean; message: string } {
  const cleanEmail = email.trim().toLowerCase()
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, message: 'Adresse e-mail invalide.' }
  }

  const list = getSubscribers()
  if (list.some((s) => s.email.toLowerCase() === cleanEmail)) {
    return { success: false, message: 'Cette adresse e-mail est déjà inscrite à la newsletter.' }
  }

  const newSub: SubscriberItem = {
    id: `sub-${Date.now()}`,
    email: cleanEmail,
    subscribedAt: new Date().toISOString(),
    source,
    status: 'active',
  }

  const updated = [newSub, ...list]
  saveSubscribers(updated)
  return { success: true, message: 'Merci pour votre inscription à la newsletter 9G MÉDIA !' }
}

export function deleteSubscriber(id: string): void {
  const list = getSubscribers().filter((s) => s.id !== id)
  saveSubscribers(list)
}

export function parseEmailsFromText(text: string): string[] {
  const matches = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g)
  return matches ? Array.from(new Set(matches.map((e) => e.toLowerCase().trim()))) : []
}

export function importSubscribersBatch(
  emails: string[],
  source = 'Import Fichier / Base'
): { addedCount: number; duplicateCount: number; invalidCount: number } {
  const currentList = getSubscribers()
  const existingSet = new Set(currentList.map((s) => s.email.toLowerCase()))
  let addedCount = 0
  let duplicateCount = 0
  let invalidCount = 0

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const newSubscribers: SubscriberItem[] = []

  for (const raw of emails) {
    const clean = raw.trim().toLowerCase()
    if (!clean) continue
    if (!emailRegex.test(clean)) {
      invalidCount++
      continue
    }
    if (existingSet.has(clean)) {
      duplicateCount++
      continue
    }
    existingSet.add(clean)
    newSubscribers.push({
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      email: clean,
      subscribedAt: new Date().toISOString(),
      source,
      status: 'active',
    })
    addedCount++
  }

  if (addedCount > 0) {
    saveSubscribers([...newSubscribers, ...currentList])
  }

  return { addedCount, duplicateCount, invalidCount }
}

export function exportSubscribersCSV(): void {
  const list = getSubscribers()
  const headers = ['ID', 'Email', 'Date Inscription', 'Source', 'Statut']
  const rows = list.map((s) => [s.id, s.email, s.subscribedAt, s.source, s.status])
  const csvContent =
    '\uFEFF' + [headers.join(','), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(','))].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `9g_media_abonnes_newsletter_${new Date().toISOString().split('T')[0]}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportSubscribersJSON(): void {
  const list = getSubscribers()
  const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `9g_media_abonnes_newsletter_${new Date().toISOString().split('T')[0]}.json`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/* =========================================================================
   NEWSLETTER CAMPAIGNS (LocalStorage)
   ========================================================================= */

const SEED_CAMPAIGNS: NewsletterCampaign[] = [
  {
    id: 'camp-1',
    subject: 'Flash Info 9G : Les temps forts de la semaine à Kinshasa et en Afrique',
    previewText: 'Enquêtes exclusives, retour sur le Plateau des Jeunes et grands angles culturels.',
    template: 'Hebdomadaire',
    body: 'Chers abonnés, voici l’essentiel de l’actualité panafricaine analysée par la rédaction de 9G MÉDIA...',
    sentAt: '2026-08-20T17:00:00Z',
    recipientsCount: 42,
  },
]

export function getCampaigns(): NewsletterCampaign[] {
  if (typeof localStorage === 'undefined') return SEED_CAMPAIGNS
  try {
    const raw = localStorage.getItem(CAMPAIGNS_KEY)
    if (raw) return JSON.parse(raw) as NewsletterCampaign[]
  } catch {}
  return SEED_CAMPAIGNS
}

export function sendNewsletterCampaign(campaign: Omit<NewsletterCampaign, 'id' | 'sentAt' | 'recipientsCount'>): NewsletterCampaign {
  const subscribers = getSubscribers().filter((s) => s.status === 'active')
  const newCamp: NewsletterCampaign = {
    ...campaign,
    id: `camp-${Date.now()}`,
    sentAt: new Date().toISOString(),
    recipientsCount: subscribers.length,
  }

  const existing = getCampaigns()
  const updated = [newCamp, ...existing]

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(updated))
  }

  return newCamp
}
