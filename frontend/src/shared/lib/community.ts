import { setUserAuthToken } from './api'

export interface UserProfile {
  id: string
  name: string
  email: string
  avatar: string
  role: 'member' | 'editor' | 'admin' | 'reader'
  joinedAt?: string
  createdAt?: string
}

export interface CommentItem {
  id: string
  articleId: string
  authorName: string
  authorEmail?: string
  authorAvatar: string
  content: string
  createdAt: string
  likes?: number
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

const USER_KEY = '9g_community_user'
const USER_TOKEN_KEY = '9g_user_token'

export function getCurrentUser(): UserProfile | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(USER_KEY)
    const token = localStorage.getItem(USER_TOKEN_KEY)
    if (token) setUserAuthToken(token)
    return raw ? (JSON.parse(raw) as UserProfile) : null
  } catch {
    return null
  }
}

export function setCurrentUserSession(user: UserProfile | null, token?: string): void {
  if (typeof localStorage === 'undefined') return
  if (!user) {
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(USER_TOKEN_KEY)
    setUserAuthToken('')
  } else {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    if (token) {
      localStorage.setItem(USER_TOKEN_KEY, token)
      setUserAuthToken(token)
    }
  }
  window.dispatchEvent(new Event('9g_auth_change'))
}

export function logout(): void {
  setCurrentUserSession(null)
}

export function parseEmailsFromText(text: string): string[] {
  const matches = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g)
  return matches ? Array.from(new Set(matches.map((e) => e.toLowerCase().trim()))) : []
}

export function exportSubscribersCSV(list: Array<{ id: string; email: string; createdAt?: string; subscribedAt?: string; source: string }>): void {
  const headers = ['ID', 'Email', 'Date Inscription', 'Source']
  const rows = list.map((s) => [s.id, s.email, s.createdAt || s.subscribedAt || '', s.source])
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

export function exportSubscribersJSON(list: unknown[]): void {
  const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `9g_media_abonnes_newsletter_${new Date().toISOString().split('T')[0]}.json`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
