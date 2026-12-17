import axios, { isAxiosError } from 'axios'
import type {
  BookingCreated,
  BookingPublic,
  CampaignDto,
  CommentDto,
  NewsDto,
  PublicUserDto,
  ServiceDto,
  SubscriberDto,
  TeamMemberDto,
} from '../types/api'
import { getNews, getService, listNews, listServices } from './staticCatalog'

const rawBase = import.meta.env.VITE_API_URL?.trim() ?? ''
export const useStaticApi = rawBase === 'static'
const apiOrigin = rawBase && rawBase !== 'static' ? rawBase.replace(/\/$/, '') : ''

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return ''
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('/uploads/')) {
    const filename = trimmed.slice('/uploads/'.length).split('?')[0] || ''
    const pathUrl = `/api/v1/media?f=${encodeURIComponent(filename)}`
    return apiOrigin ? `${apiOrigin}${pathUrl}` : pathUrl
  }
  if (trimmed.startsWith('/api/v1/media') && apiOrigin) {
    return `${apiOrigin}${trimmed}`
  }
  return trimmed
}

type Lang = 'fr' | 'en'

function lang(): Lang {
  const current = document.documentElement.lang || 'fr'
  return current.startsWith('en') ? 'en' : 'fr'
}

function getClientId(): string {
  if (typeof localStorage === 'undefined') return 'ssr-client'
  let cid = localStorage.getItem('9g_client_id')
  if (!cid) {
    cid = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem('9g_client_id', cid)
  }
  return cid
}

export class ApiStatusError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiStatusError'
    this.status = status
  }
}

export function errorStatus(err: unknown): number | undefined {
  if (err instanceof ApiStatusError) return err.status
  if (isAxiosError(err)) return err.response?.status
  return undefined
}

export const api = axios.create({
  baseURL: apiOrigin ? `${apiOrigin}/api/v1` : '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      isAxiosError(err) &&
      err.response?.status === 401 &&
      typeof err.config?.url === 'string' &&
      err.config.url.startsWith('/admin') &&
      !err.config.url.startsWith('/admin/login')
    ) {
      adminTokenCache = ''
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('9g_cms_auth')
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('9g_admin_unauthorized'))
      }
    }
    return Promise.reject(err)
  },
)

let adminTokenCache = ''
let userTokenCache = ''

export function setAuthToken(token: string) {
  adminTokenCache = token
}

export function setUserAuthToken(token: string) {
  userTokenCache = token
}

function adminHeaders() {
  const token =
    adminTokenCache || (typeof localStorage !== 'undefined' ? localStorage.getItem('9g_cms_auth') ?? '' : '')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function userHeaders() {
  const token =
    userTokenCache || (typeof localStorage !== 'undefined' ? localStorage.getItem('9g_user_token') ?? '' : '')
  const headers: Record<string, string> = { 'x-client-id': getClientId() }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

export function setApiLang(next: string): void {
  if (useStaticApi) return
  api.defaults.headers.common['Accept-Language'] = next
}

const BOOKING_KEY = '9g-bookings'
const NEWSLETTER_KEY = '9g-newsletter'
const CONTACT_KEY = '9g-contacts'

function readBookings(): Array<BookingPublic & { serviceSlug: string; emailRaw: string }> {
  try {
    const raw = localStorage.getItem(BOOKING_KEY)
    return raw ? (JSON.parse(raw) as Array<BookingPublic & { serviceSlug: string; emailRaw: string }>) : []
  } catch {
    return []
  }
}

function writeBookings(rows: Array<BookingPublic & { serviceSlug: string; emailRaw: string }>): void {
  localStorage.setItem(BOOKING_KEY, JSON.stringify(rows))
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!local || !domain) return '***'
  return `${local.slice(0, 1)}***@${domain}`
}

function makeReference(date = new Date()): string {
  const ymd = date.toISOString().slice(0, 10).replaceAll('-', '')
  const rand = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, '0')
  return `9G-${ymd}-${rand}`
}

export async function fetchServices(): Promise<ServiceDto[]> {
  if (useStaticApi) return listServices(lang())
  try {
    const { data } = await api.get<{ data: ServiceDto[] }>('/services')
    return data.data
  } catch {
    return listServices(lang())
  }
}

export async function fetchService(slug: string): Promise<ServiceDto> {
  if (useStaticApi) {
    const row = getService(slug, lang())
    if (!row) throw new ApiStatusError(404, 'Service introuvable')
    return row
  }
  try {
    const { data } = await api.get<{ data: ServiceDto }>(`/services/${slug}`)
    return data.data
  } catch {
    const row = getService(slug, lang())
    if (!row) throw new ApiStatusError(404, 'Service introuvable')
    return row
  }
}

export async function fetchNews(params?: { type?: 'story' | 'breaking'; rubric?: string }): Promise<NewsDto[]> {
  if (useStaticApi) return listNews(lang(), params)
  try {
    const { data } = await api.get<{ data: NewsDto[] }>('/news', { params })
    return data.data
  } catch {
    return listNews(lang(), params)
  }
}

export async function fetchNewsItem(slug: string): Promise<NewsDto> {
  if (useStaticApi) {
    const row = getNews(slug, lang())
    if (!row) throw new ApiStatusError(404, 'Article introuvable')
    return row
  }
  try {
    const { data } = await api.get<{ data: NewsDto }>(`/news/${slug}`)
    return data.data
  } catch {
    const row = getNews(slug, lang())
    if (!row) throw new ApiStatusError(404, 'Article introuvable')
    return row
  }
}

export async function fetchTeamMembers(): Promise<TeamMemberDto[]> {
  if (useStaticApi) return []
  try {
    const { data } = await api.get<{ data: TeamMemberDto[] }>('/team')
    return data.data
  } catch {
    return []
  }
}

export async function createBooking(payload: Record<string, unknown>): Promise<BookingCreated> {
  if (useStaticApi) {
    const serviceSlug = String(payload.serviceSlug ?? '')
    const service = getService(serviceSlug, lang())
    if (!service) throw new ApiStatusError(404, 'Service introuvable')
    const email = String(payload.email ?? '').toLowerCase()
    const now = Date.now()
    const existing = readBookings()
    const duplicate = existing.some(
      (b) => b.emailRaw === email && b.serviceSlug === serviceSlug && Date.parse(b.createdAt) > now - 24 * 60 * 60 * 1000,
    )
    if (duplicate) throw new ApiStatusError(409, 'duplicate')
    const createdAt = new Date().toISOString()
    const reference = makeReference()
    existing.push({
      reference,
      status: 'new',
      createdAt,
      fullName: String(payload.fullName ?? ''),
      email: maskEmail(email),
      emailRaw: email,
      country: String(payload.country ?? ''),
      profile: String(payload.profile ?? ''),
      sector: payload.sector ? String(payload.sector) : null,
      serviceTitle: service.title,
      serviceSlug,
    })
    writeBookings(existing)
    return { reference, serviceTitle: service.title, createdAt }
  }
  const { data } = await api.post<BookingCreated>('/bookings', payload)
  return data
}

export async function fetchBooking(reference: string): Promise<BookingPublic> {
  if (useStaticApi) {
    const row = readBookings().find((b) => b.reference === reference)
    if (!row) throw new ApiStatusError(404, 'Dossier introuvable')
    return {
      reference: row.reference,
      status: row.status,
      createdAt: row.createdAt,
      fullName: row.fullName,
      email: row.email,
      country: row.country,
      profile: row.profile,
      sector: row.sector,
      serviceTitle: row.serviceTitle,
    }
  }
  const { data } = await api.get<{ data: BookingPublic }>(`/bookings/${reference}`)
  return data.data
}

export async function subscribeNewsletter(email: string, consent: boolean, source = 'footer'): Promise<{ created: boolean }> {
  if (useStaticApi) {
    const normalized = email.toLowerCase()
    try {
      const raw = localStorage.getItem(NEWSLETTER_KEY)
      const list: string[] = raw ? (JSON.parse(raw) as string[]) : []
      if (list.includes(normalized)) return { created: false }
      list.push(normalized)
      localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(list))
    } catch {
      /* ignore */
    }
    return { created: true }
  }
  const { data } = await api.post<{ created: boolean }>('/newsletter', { email, consent, source })
  return data
}

export async function sendContact(payload: Record<string, unknown>): Promise<void> {
  if (useStaticApi) {
    try {
      const raw = localStorage.getItem(CONTACT_KEY)
      const list: unknown[] = raw ? (JSON.parse(raw) as unknown[]) : []
      list.push({ ...payload, createdAt: new Date().toISOString() })
      localStorage.setItem(CONTACT_KEY, JSON.stringify(list))
    } catch {
      /* still acknowledge locally */
    }
    return
  }
  await api.post('/contact', payload)
}

// --- READER AUTH, LIKES, COMMENTS & METRICS ---

export async function registerReader(name: string, email: string, password: string): Promise<{ token: string; user: PublicUserDto }> {
  const { data } = await api.post<{ data: { token: string; user: PublicUserDto } }>('/auth/register', {
    name,
    email,
    password,
  })
  return data.data
}

export async function loginReader(email: string, password: string): Promise<{ token: string; user: PublicUserDto }> {
  const { data } = await api.post<{ data: { token: string; user: PublicUserDto } }>('/auth/login', {
    email,
    password,
  })
  return data.data
}

export async function fetchArticleLikesApi(slug: string): Promise<{ count: number; isLiked: boolean }> {
  const { data } = await api.get<{ data: { count: number; isLiked: boolean } }>(`/news/${slug}/likes`, {
    headers: userHeaders(),
  })
  return data.data
}

export async function toggleArticleLikeApi(slug: string): Promise<{ count: number; isLiked: boolean }> {
  const { data } = await api.post<{ data: { count: number; isLiked: boolean } }>(
    `/news/${slug}/like`,
    {},
    { headers: userHeaders() },
  )
  return data.data
}

export async function fetchArticleCommentsApi(slug: string): Promise<CommentDto[]> {
  const { data } = await api.get<{ data: CommentDto[] }>(`/news/${slug}/comments`)
  return data.data
}

export async function postArticleCommentApi(slug: string, content: string): Promise<CommentDto> {
  const { data } = await api.post<{ data: CommentDto }>(
    `/news/${slug}/comments`,
    { content },
    { headers: userHeaders() },
  )
  return data.data
}

export async function incrementViews(slug: string): Promise<number | null> {
  if (useStaticApi) return null
  try {
    const { data } = await api.post<{ data?: { views?: number } }>(`/news/${slug}/view`)
    return typeof data?.data?.views === 'number' ? data.data.views : null
  } catch {
    return null
  }
}

export async function incrementClicks(slug: string): Promise<void> {
  if (useStaticApi) return
  try {
    await api.post(`/news/${slug}/click`)
  } catch {
    // silently fail
  }
}

// --- ADMIN & CMS API ---

export async function loginAdmin(email: string, password: string): Promise<string> {
  const { data } = await api.post('/admin/login', { email, password })
  const token = data.data.token
  setAuthToken(token)
  return token
}

type UploadMime = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'

function inferImageMime(file: File): UploadMime | null {
  const t = file.type.toLowerCase()
  if (t === 'image/jpeg' || t === 'image/jpg') return 'image/jpeg'
  if (t === 'image/png') return 'image/png'
  if (t === 'image/webp') return 'image/webp'
  if (t === 'image/gif') return 'image/gif'
  const lower = file.name.toLowerCase()
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.gif')) return 'image/gif'
  return null
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Impossible de lire le fichier.'))
    reader.readAsDataURL(blob)
  })
}

async function compressImageIfNeeded(file: File, mime: UploadMime): Promise<{ base64: string; contentType: UploadMime }> {
  if (mime === 'image/gif' || file.size <= 1.2 * 1024 * 1024 || typeof document === 'undefined') {
    return { base64: await readAsDataUrl(file), contentType: mime }
  }
  try {
    const objectUrl = URL.createObjectURL(file)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image()
        el.onload = () => resolve(el)
        el.onerror = () => reject(new Error('Image decode failed'))
        el.src = objectUrl
      })
      const maxDim = 1920
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1))
      const w = Math.max(1, Math.round(img.width * scale))
      const h = Math.max(1, Math.round(img.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return { base64: await readAsDataUrl(file), contentType: mime }
      ctx.drawImage(img, 0, 0, w, h)
      const outMime: UploadMime = mime === 'image/png' ? 'image/png' : 'image/jpeg'
      const dataUrl = canvas.toDataURL(outMime, 0.85)
      if (dataUrl.length < file.size * 1.4) {
        return { base64: dataUrl, contentType: outMime }
      }
    } finally {
      URL.revokeObjectURL(objectUrl)
    }
  } catch {
    // Fallback to raw file if canvas compression fails
  }
  return { base64: await readAsDataUrl(file), contentType: mime }
}

export async function adminUploadImage(file: File): Promise<string> {
  const mime = inferImageMime(file)
  if (!mime) {
    throw new Error('Format image non supporté. Utilisez JPEG, PNG, WEBP ou GIF.')
  }
  const { base64, contentType } = await compressImageIfNeeded(file, mime)
  const { data } = await api.post<{ data: { url: string } }>(
    '/admin/upload',
    {
      filename: file.name,
      contentType,
      dataBase64: base64,
    },
    { headers: adminHeaders(), timeout: 60000 },
  )
  return data.data.url
}

export async function adminFetchNews(): Promise<any[]> {
  const { data } = await api.get<{ data: any[] }>('/admin/news', { headers: adminHeaders() })
  return data.data
}

export async function adminCreateNews(payload: any): Promise<any> {
  const { data } = await api.post('/admin/news', payload, { headers: adminHeaders() })
  return data.data
}

export async function adminUpdateNews(id: string, payload: any): Promise<any> {
  const { data } = await api.put(`/admin/news/${id}`, payload, { headers: adminHeaders() })
  return data.data
}

export async function adminDeleteNews(id: string): Promise<void> {
  await api.delete(`/admin/news/${id}`, { headers: adminHeaders() })
}

export async function adminDeleteAllNews(): Promise<{ deletedCount: number }> {
  const { data } = await api.delete<{ data: { deletedCount: number } }>('/admin/news', { headers: adminHeaders() })
  return data.data
}

export async function adminFetchBookings(): Promise<any[]> {
  if (useStaticApi) return readBookings()
  const { data } = await api.get<{ data: any[] }>('/admin/bookings', { headers: adminHeaders() })
  return data.data
}

export async function adminUpdateBookingStatus(reference: string, status: 'new' | 'in_review' | 'contacted' | 'closed'): Promise<void> {
  await api.patch(`/admin/bookings/${reference}`, { status }, { headers: adminHeaders() })
}

export async function adminDeleteBooking(reference: string): Promise<void> {
  await api.delete(`/admin/bookings/${reference}`, { headers: adminHeaders() })
}

export async function adminFetchSubscribers(): Promise<SubscriberDto[]> {
  const { data } = await api.get<{ data: SubscriberDto[] }>('/admin/subscribers', { headers: adminHeaders() })
  return data.data
}

export async function adminImportSubscribersBatch(
  emails: string[],
  source = 'Import CMS',
): Promise<{ addedCount: number; duplicateCount: number }> {
  const { data } = await api.post<{ data: { addedCount: number; duplicateCount: number } }>(
    '/admin/subscribers/batch',
    { emails, source },
    { headers: adminHeaders() },
  )
  return data.data
}

export async function adminDeleteSubscriber(id: string): Promise<void> {
  await api.delete(`/admin/subscribers/${id}`, { headers: adminHeaders() })
}

export async function adminFetchCampaigns(): Promise<CampaignDto[]> {
  const { data } = await api.get<{ data: CampaignDto[] }>('/admin/campaigns', { headers: adminHeaders() })
  return data.data
}

export async function adminCreateCampaign(payload: {
  subject: string
  previewText?: string
  template: string
  body: string
}): Promise<CampaignDto> {
  const { data } = await api.post<{ data: CampaignDto }>('/admin/campaigns', payload, { headers: adminHeaders() })
  return data.data
}

export async function adminCreateTeamMember(payload: {
  name: string
  role: string
  photoUrl: string
  bio?: string
}): Promise<TeamMemberDto> {
  const { data } = await api.post<{ data: TeamMemberDto }>('/admin/team', payload, { headers: adminHeaders() })
  return data.data
}

export async function adminUpdateTeamMember(
  id: string,
  payload: Partial<{ name: string; role: string; photoUrl: string; bio: string }>,
): Promise<TeamMemberDto> {
  const { data } = await api.put<{ data: TeamMemberDto }>(`/admin/team/${id}`, payload, { headers: adminHeaders() })
  return data.data
}

export async function adminDeleteTeamMember(id: string): Promise<void> {
  await api.delete(`/admin/team/${id}`, { headers: adminHeaders() })
}
