import axios, { isAxiosError } from 'axios'
import type { BookingCreated, BookingPublic, NewsDto, ServiceDto } from '../types/api'
import { getNews, getService, listNews, listServices } from './staticCatalog'

const rawBase = import.meta.env.VITE_API_URL?.trim() ?? ''
export const useStaticApi = !rawBase || rawBase === 'static'

type Lang = 'fr' | 'en'

function lang(): Lang {
  const current = document.documentElement.lang || 'fr'
  return current.startsWith('en') ? 'en' : 'fr'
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
  baseURL: useStaticApi ? '/api/v1' : `${rawBase.replace(/\/$/, '')}/api/v1`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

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

export async function subscribeNewsletter(email: string, consent: boolean): Promise<{ created: boolean }> {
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
  const { data } = await api.post<{ created: boolean }>('/newsletter', { email, consent, source: 'footer' })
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


// --- ADMIN & CMS API ---

export function setAuthToken(token: string) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

export async function loginAdmin(email: string, password: string): Promise<string> {
  const { data } = await api.post('/admin/login', { email, password })
  const token = data.data.token
  setAuthToken(token)
  return token
}

export async function adminCreateNews(payload: any): Promise<any> {
  if (useStaticApi) return payload // mock fallback if static
  const { data } = await api.post('/admin/news', payload)
  return data.data
}

export async function adminUpdateNews(id: string, payload: any): Promise<any> {
  if (useStaticApi) return payload
  const { data } = await api.put(`/admin/news/${id}`, payload)
  return data.data
}

export async function adminDeleteNews(id: string): Promise<void> {
  if (useStaticApi) return
  await api.delete(`/admin/news/${id}`)
}

export async function adminFetchBookings(): Promise<any[]> {
  if (useStaticApi) return readBookings()
  try {
    const { data } = await api.get<{ data: any[] }>('/admin/bookings')
    return data.data
  } catch {
    return readBookings()
  }
}

export async function incrementViews(slug: string): Promise<void> {
  if (useStaticApi) return
  try {
    await api.post(`/news/${slug}/view`)
  } catch {
    // silently fail
  }
}

