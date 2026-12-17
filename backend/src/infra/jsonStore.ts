import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { makeBookingReference, newId } from '../lib/ids.js'
import { dataDir, defaultTeamMembers, loadCatalog } from './defaults.js'
import { conflict, notFound } from './errors.js'
import type {
  BookingRecord,
  BookingStatus,
  CampaignRecord,
  CommentRecord,
  ContactRecord,
  CreateBookingInput,
  DataStore,
  NewsFilter,
  NewsRecord,
  PublicUser,
  ServiceRecord,
  SubscriberRecord,
  TeamMemberRecord,
  UserRecord,
} from './storeTypes.js'

interface Runtime {
  services: ServiceRecord[]
  news: NewsRecord[]
  bookings: BookingRecord[]
  subscribers: SubscriberRecord[]
  contacts: ContactRecord[]
  users: UserRecord[]
  comments: CommentRecord[]
  likes: Array<{ articleSlug: string; clientKey: string }>
  teamMembers: TeamMemberRecord[]
  campaigns: CampaignRecord[]
}

const runtimePath = path.join(dataDir, 'runtime.json')

function nowIso(): string {
  return new Date().toISOString()
}

function stampServices(raw: ServiceRecord[]): ServiceRecord[] {
  const t = nowIso()
  return raw.map((s) => ({
    ...s,
    createdAt: s.createdAt ?? t,
    updatedAt: s.updatedAt ?? t,
  }))
}

function stampNews(raw: NewsRecord[]): NewsRecord[] {
  const t = nowIso()
  return raw.map((n) => ({
    ...n,
    format: n.format ?? 'article',
    coverTone: n.coverTone ?? 'teal',
    isFeatured: Boolean(n.isFeatured),
    views: Number(n.views ?? 0),
    clicks: Number(n.clicks ?? 0),
    createdAt: n.createdAt ?? t,
    updatedAt: n.updatedAt ?? t,
  }))
}

export class JsonStore implements DataStore {
  private runtime!: Runtime

  init(): void {
    mkdirSync(dataDir, { recursive: true })
    const catalog = loadCatalog()
    const t = nowIso()

    if (!existsSync(runtimePath)) {
      this.runtime = {
        services: stampServices(catalog.services),
        news: stampNews(catalog.news),
        bookings: [],
        subscribers: [],
        contacts: [],
        users: [],
        comments: [],
        likes: [],
        teamMembers: defaultTeamMembers(t),
        campaigns: [],
      }
      this.persist()
      return
    }

    const loaded = JSON.parse(readFileSync(runtimePath, 'utf8')) as Partial<Runtime>
    this.runtime = {
      services: loaded.services && loaded.services.length > 0 ? stampServices(loaded.services) : stampServices(catalog.services),
      // IMPORTANT: Preserve CMS edits/creations/deletions in runtime.json (including intentional [] empty list) across restarts!
      news: Array.isArray(loaded.news) ? stampNews(loaded.news) : stampNews(catalog.news),
      bookings: loaded.bookings ?? [],
      subscribers: loaded.subscribers ?? [],
      contacts: loaded.contacts ?? [],
      users: loaded.users ?? [],
      comments: loaded.comments ?? [],
      likes: loaded.likes ?? [],
      teamMembers: loaded.teamMembers && loaded.teamMembers.length > 0 ? loaded.teamMembers : defaultTeamMembers(t),
      campaigns: loaded.campaigns ?? [],
    }
    this.persist()
  }

  private persist(): void {
    writeFileSync(runtimePath, JSON.stringify(this.runtime, null, 2), 'utf8')
  }

  async ping(): Promise<boolean> {
    return true
  }

  async listActiveServices(): Promise<ServiceRecord[]> {
    return this.runtime.services.filter((s) => s.isActive)
  }

  async getActiveServiceBySlug(slug: string): Promise<ServiceRecord | null> {
    return this.runtime.services.find((s) => s.slug === slug && s.isActive) ?? null
  }

  async listPublishedNews(filter?: NewsFilter): Promise<NewsRecord[]> {
    return this.runtime.news
      .filter((n) => n.isPublished)
      .filter((n) => (filter?.type ? n.type === filter.type : true))
      .filter((n) => (filter?.rubric ? n.rubric === filter.rubric : true))
      .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
  }

  async listAllNews(): Promise<NewsRecord[]> {
    return [...this.runtime.news].sort((a, b) => (b.publishedAt ?? b.createdAt).localeCompare(a.publishedAt ?? a.createdAt))
  }

  async getPublishedNewsBySlug(slug: string): Promise<NewsRecord | null> {
    return this.runtime.news.find((n) => n.slug === slug && n.isPublished) ?? null
  }

  private resolveUniqueSlug(rawSlug?: string): string {
    const cleaned = (rawSlug || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)+/g, '')
      .slice(0, 160)
    const base = cleaned || `article-${Date.now()}`
    let candidate = base
    let suffix = 2
    while (this.runtime.news.some((n) => n.slug === candidate)) {
      candidate = `${base.slice(0, 170)}-${suffix}`
      suffix += 1
    }
    return candidate
  }

  async createNews(input: Partial<NewsRecord>): Promise<NewsRecord> {
    const isPublished = input.isPublished ?? false
    const slug = this.resolveUniqueSlug(input.slug || input.titleFr)
    const news: NewsRecord = {
      id: input.id || newId(),
      slug,
      rubric: input.rubric || 'articles',
      type: input.type || 'story',
      format: input.format || 'article',
      titleFr: input.titleFr || '',
      titleEn: input.titleEn || input.titleFr || '',
      excerptFr: input.excerptFr || '',
      excerptEn: input.excerptEn || input.excerptFr || '',
      bodyFr: input.bodyFr || '',
      bodyEn: input.bodyEn || input.bodyFr || '',
      authorFr: input.authorFr || 'Rédaction 9G MÉDIA',
      authorEn: input.authorEn || input.authorFr || '9G Newsroom',
      coverTone: input.coverTone || 'teal',
      isFeatured: input.isFeatured ?? false,
      isPublished,
      publishedAt: input.publishedAt || (isPublished ? nowIso() : null),
      createdAt: nowIso(),
      updatedAt: nowIso(),
      youtubeUrl: input.youtubeUrl || null,
      imageUrl: input.imageUrl || null,
      views: 0,
      clicks: 0,
    }
    this.runtime.news.unshift(news)
    this.persist()
    return news
  }

  async updateNews(id: string, input: Partial<NewsRecord>): Promise<NewsRecord> {
    const idx = this.runtime.news.findIndex((n) => n.id === id)
    if (idx === -1) throw notFound('Article introuvable')
    const current = this.runtime.news[idx] as NewsRecord
    const nextSlug = (input.slug ?? current.slug).slice(0, 191)
    if (nextSlug !== current.slug && this.runtime.news.some((n) => n.slug === nextSlug && n.id !== id)) {
      throw conflict('Un autre article utilise déjà ce lien (slug).')
    }
    const updated: NewsRecord = {
      ...current,
      ...input,
      id: current.id,
      slug: nextSlug,
      rubric: input.rubric ?? current.rubric,
      type: input.type ?? current.type,
      format: input.format ?? current.format,
      titleFr: input.titleFr ?? current.titleFr,
      titleEn: input.titleEn ?? current.titleEn,
      excerptFr: input.excerptFr ?? current.excerptFr,
      excerptEn: input.excerptEn ?? current.excerptEn,
      bodyFr: input.bodyFr ?? current.bodyFr,
      bodyEn: input.bodyEn ?? current.bodyEn,
      authorFr: input.authorFr ?? current.authorFr,
      authorEn: input.authorEn ?? current.authorEn,
      coverTone: input.coverTone ?? current.coverTone,
      isFeatured: input.isFeatured ?? current.isFeatured,
      isPublished: input.isPublished ?? current.isPublished,
      publishedAt: input.publishedAt !== undefined ? input.publishedAt : current.publishedAt,
      createdAt: current.createdAt,
      updatedAt: nowIso(),
      youtubeUrl: input.youtubeUrl !== undefined ? input.youtubeUrl : current.youtubeUrl,
      imageUrl: input.imageUrl !== undefined ? input.imageUrl : current.imageUrl,
      views: current.views || 0,
      clicks: current.clicks || 0,
    }
    this.runtime.news[idx] = updated
    this.persist()
    return updated
  }

  async deleteNews(id: string): Promise<void> {
    const idx = this.runtime.news.findIndex((n) => n.id === id)
    if (idx === -1) throw notFound('Article introuvable')
    this.runtime.news.splice(idx, 1)
    this.persist()
  }

  async deleteAllNews(): Promise<number> {
    const count = this.runtime.news.length
    this.runtime.news = []
    this.persist()
    return count
  }

  async incrementNewsViewsBySlug(slug: string): Promise<number> {
    const idx = this.runtime.news.findIndex((n) => n.slug === slug)
    if (idx === -1) return 0
    const current = this.runtime.news[idx] as NewsRecord
    current.views = (current.views || 0) + 1
    this.runtime.news[idx] = current
    this.persist()
    return current.views
  }

  async incrementNewsClicksBySlug(slug: string): Promise<number> {
    const idx = this.runtime.news.findIndex((n) => n.slug === slug)
    if (idx === -1) return 0
    const current = this.runtime.news[idx] as NewsRecord
    current.clicks = (current.clicks || 0) + 1
    this.runtime.news[idx] = current
    this.persist()
    return current.clicks
  }

  async createBooking(input: CreateBookingInput) {
    const service = await this.getActiveServiceBySlug(input.serviceSlug)
    if (!service) throw notFound('Service introuvable ou inactif')

    const email = input.email.toLowerCase()
    const cutoff = Date.now() - 24 * 60 * 60 * 1000
    const duplicate = this.runtime.bookings.some(
      (b) => b.email === email && b.serviceId === service.id && Date.parse(b.createdAt) > cutoff,
    )
    if (duplicate) {
      throw conflict('Une demande pour ce service a déjà été envoyée avec cet e-mail au cours des dernières 24 heures.')
    }

    const booking: BookingRecord = {
      id: newId(),
      reference: makeBookingReference(),
      serviceId: service.id,
      fullName: input.fullName,
      email,
      phone: input.phone ?? null,
      country: input.country,
      profile: input.profile,
      sector: input.sector ?? null,
      message: input.message,
      status: 'new',
      createdAt: nowIso(),
    }
    this.runtime.bookings.push(booking)
    this.persist()
    return {
      ...booking,
      serviceTitleFr: service.titleFr,
      serviceTitleEn: service.titleEn,
    }
  }

  async getBookingByReference(reference: string) {
    const booking = this.runtime.bookings.find((b) => b.reference === reference)
    if (!booking) return null
    const service = this.runtime.services.find((s) => s.id === booking.serviceId)
    if (!service) return null
    return {
      ...booking,
      serviceTitleFr: service.titleFr,
      serviceTitleEn: service.titleEn,
    }
  }

  async listBookings() {
    const services = new Map(this.runtime.services.map((s) => [s.id, s]))
    return [...this.runtime.bookings]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((b) => {
        const svc = services.get(b.serviceId)
        return {
          ...b,
          serviceTitleFr: svc?.titleFr ?? 'Service',
          serviceSlug: svc?.slug ?? '',
        }
      })
  }

  async updateBookingStatus(reference: string, status: BookingStatus): Promise<BookingRecord> {
    const idx = this.runtime.bookings.findIndex((b) => b.reference === reference)
    if (idx === -1) throw notFound('Réservation introuvable')
    const cur = this.runtime.bookings[idx] as BookingRecord
    cur.status = status
    this.persist()
    return cur
  }

  async deleteBooking(reference: string): Promise<void> {
    const idx = this.runtime.bookings.findIndex((b) => b.reference === reference)
    if (idx === -1) throw notFound('Réservation introuvable')
    this.runtime.bookings.splice(idx, 1)
    this.persist()
  }

  async subscribe(email: string, source: string): Promise<{ created: boolean }> {
    const normalized = email.toLowerCase().trim()
    const existing = this.runtime.subscribers.find((s) => s.email === normalized)
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true
        existing.consentAt = nowIso()
        existing.source = source
        this.persist()
      }
      return { created: false }
    }
    this.runtime.subscribers.push({
      id: newId(),
      email: normalized,
      consentAt: nowIso(),
      source,
      isActive: true,
      createdAt: nowIso(),
    })
    this.persist()
    return { created: true }
  }

  async listSubscribers(): Promise<SubscriberRecord[]> {
    return [...this.runtime.subscribers]
      .filter((s) => s.isActive)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async importSubscribersBatch(emails: string[], source: string): Promise<{ addedCount: number; duplicateCount: number }> {
    let addedCount = 0
    let duplicateCount = 0
    const seen = new Set<string>()
    for (const raw of emails) {
      const normalized = raw.trim().toLowerCase()
      if (!normalized || seen.has(normalized)) continue
      seen.add(normalized)
      const res = await this.subscribe(normalized, source)
      if (res.created) addedCount++
      else duplicateCount++
    }
    return { addedCount, duplicateCount }
  }

  async deleteSubscriber(id: string): Promise<void> {
    const idx = this.runtime.subscribers.findIndex((s) => s.id === id)
    if (idx === -1) throw notFound('Abonné introuvable')
    this.runtime.subscribers.splice(idx, 1)
    this.persist()
  }

  async listCampaigns(): Promise<CampaignRecord[]> {
    return [...this.runtime.campaigns].sort((a, b) => b.sentAt.localeCompare(a.sentAt))
  }

  async createCampaign(input: { subject: string; previewText?: string; template: string; body: string }): Promise<CampaignRecord> {
    const activeCount = this.runtime.subscribers.filter((s) => s.isActive).length
    const campaign: CampaignRecord = {
      id: newId(),
      subject: input.subject,
      previewText: input.previewText ?? null,
      template: input.template,
      body: input.body,
      recipientsCount: activeCount,
      sentAt: nowIso(),
    }
    this.runtime.campaigns.unshift(campaign)
    this.persist()
    return campaign
  }

  async createContact(input: { fullName: string; email: string; subject: string; message: string }): Promise<ContactRecord> {
    const contact: ContactRecord = {
      id: newId(),
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      subject: input.subject,
      message: input.message,
      createdAt: nowIso(),
    }
    this.runtime.contacts.push(contact)
    this.persist()
    return contact
  }

  async listTeamMembers(): Promise<TeamMemberRecord[]> {
    return [...this.runtime.teamMembers].sort((a, b) => a.sortOrder - b.sortOrder)
  }

  async createTeamMember(input: { name: string; role: string; photoUrl: string; bio?: string }): Promise<TeamMemberRecord> {
    const member: TeamMemberRecord = {
      id: newId(),
      name: input.name,
      role: input.role,
      photoUrl: input.photoUrl,
      bio: input.bio ?? null,
      sortOrder: this.runtime.teamMembers.length + 1,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    this.runtime.teamMembers.push(member)
    this.persist()
    return member
  }

  async updateTeamMember(id: string, input: Partial<{ name: string; role: string; photoUrl: string; bio: string }>): Promise<TeamMemberRecord> {
    const idx = this.runtime.teamMembers.findIndex((m) => m.id === id)
    if (idx === -1) throw notFound('Membre introuvable')
    const cur = this.runtime.teamMembers[idx] as TeamMemberRecord
    const updated: TeamMemberRecord = {
      ...cur,
      ...input,
      bio: input.bio !== undefined ? input.bio : cur.bio,
      updatedAt: nowIso(),
    }
    this.runtime.teamMembers[idx] = updated
    this.persist()
    return updated
  }

  async deleteTeamMember(id: string): Promise<void> {
    const idx = this.runtime.teamMembers.findIndex((m) => m.id === id)
    if (idx === -1) throw notFound('Membre introuvable')
    this.runtime.teamMembers.splice(idx, 1)
    this.persist()
  }

  async registerUser(input: { name: string; email: string; passwordHash: string; avatar: string }): Promise<PublicUser> {
    const email = input.email.toLowerCase().trim()
    if (this.runtime.users.some((u) => u.email === email)) {
      throw conflict('Un compte existe déjà avec cette adresse e-mail.')
    }
    const user: UserRecord = {
      id: newId(),
      name: input.name.trim(),
      email,
      passwordHash: input.passwordHash,
      avatar: input.avatar,
      role: 'reader',
      createdAt: nowIso(),
    }
    this.runtime.users.push(user)
    this.persist()
    const { passwordHash: _pw, ...pub } = user
    return pub
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.toLowerCase().trim()
    return this.runtime.users.find((u) => u.email === normalized) ?? null
  }

  async findUserById(id: string): Promise<PublicUser | null> {
    const u = this.runtime.users.find((row) => row.id === id)
    if (!u) return null
    const { passwordHash: _pw, ...pub } = u
    return pub
  }

  async getArticleLikes(articleSlug: string, clientKey?: string): Promise<{ count: number; isLiked: boolean }> {
    const rows = this.runtime.likes.filter((l) => l.articleSlug === articleSlug)
    const isLiked = clientKey ? rows.some((l) => l.clientKey === clientKey) : false
    return { count: rows.length, isLiked }
  }

  async toggleArticleLike(articleSlug: string, clientKey: string): Promise<{ count: number; isLiked: boolean }> {
    const idx = this.runtime.likes.findIndex((l) => l.articleSlug === articleSlug && l.clientKey === clientKey)
    let isLiked: boolean
    if (idx !== -1) {
      this.runtime.likes.splice(idx, 1)
      isLiked = false
    } else {
      this.runtime.likes.push({ articleSlug, clientKey })
      isLiked = true
    }
    this.persist()
    const count = this.runtime.likes.filter((l) => l.articleSlug === articleSlug).length
    return { count, isLiked }
  }

  async listComments(articleSlug: string): Promise<CommentRecord[]> {
    return this.runtime.comments
      .filter((c) => c.articleSlug === articleSlug)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async createComment(input: {
    articleSlug: string
    userId?: string
    authorName: string
    authorEmail: string
    authorAvatar: string
    content: string
  }): Promise<CommentRecord> {
    const comment: CommentRecord = {
      id: newId(),
      articleSlug: input.articleSlug,
      userId: input.userId ?? null,
      authorName: input.authorName,
      authorEmail: input.authorEmail,
      authorAvatar: input.authorAvatar,
      content: input.content.trim(),
      createdAt: nowIso(),
    }
    this.runtime.comments.unshift(comment)
    this.persist()
    return comment
  }
}
