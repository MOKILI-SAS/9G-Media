import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise'
import { makeBookingReference, newId } from '../lib/ids.js'
import { defaultTeamMembers, loadCatalog } from './defaults.js'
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

const here = path.dirname(fileURLToPath(import.meta.url))
const schemaSqlPath = path.resolve(here, '../../sql/schema.sql')

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString()
  if (typeof val === 'string') return new Date(val).toISOString()
  return new Date().toISOString()
}

function toMysqlDate(val: string | null | undefined): Date | null {
  if (!val) return null
  const d = new Date(val)
  return Number.isNaN(d.getTime()) ? null : d
}

function mapService(r: RowDataPacket): ServiceRecord {
  return {
    id: String(r.id),
    slug: String(r.slug),
    category: String(r.category),
    titleFr: String(r.titleFr),
    titleEn: String(r.titleEn),
    summaryFr: String(r.summaryFr),
    summaryEn: String(r.summaryEn),
    descriptionFr: String(r.descriptionFr),
    descriptionEn: String(r.descriptionEn),
    audienceFr: String(r.audienceFr),
    audienceEn: String(r.audienceEn),
    outcomesFr: String(r.outcomesFr),
    outcomesEn: String(r.outcomesEn),
    isActive: Boolean(r.isActive),
    ctaLabelFr: String(r.ctaLabelFr),
    ctaLabelEn: String(r.ctaLabelEn),
    createdAt: toIso(r.createdAt),
    updatedAt: toIso(r.updatedAt),
  }
}

function mapNews(r: RowDataPacket): NewsRecord {
  return {
    id: String(r.id),
    slug: String(r.slug),
    rubric: String(r.rubric),
    type: r.type === 'breaking' ? 'breaking' : 'story',
    format: String(r.format),
    titleFr: String(r.titleFr),
    titleEn: String(r.titleEn),
    excerptFr: String(r.excerptFr),
    excerptEn: String(r.excerptEn),
    bodyFr: String(r.bodyFr),
    bodyEn: String(r.bodyEn),
    authorFr: String(r.authorFr),
    authorEn: String(r.authorEn),
    coverTone: String(r.coverTone),
    isFeatured: Boolean(r.isFeatured),
    isPublished: Boolean(r.isPublished),
    publishedAt: r.publishedAt ? toIso(r.publishedAt) : null,
    youtubeUrl: r.youtubeUrl ? String(r.youtubeUrl) : null,
    imageUrl: r.imageUrl ? String(r.imageUrl) : null,
    views: Number(r.views ?? 0),
    clicks: Number(r.clicks ?? 0),
    createdAt: toIso(r.createdAt),
    updatedAt: toIso(r.updatedAt),
  }
}

export class MysqlSqlStore implements DataStore {
  private readonly pool: Pool

  constructor(databaseUrl: string) {
    this.pool = mysql.createPool(databaseUrl)
  }

  async init(): Promise<void> {
    const ddl = readFileSync(schemaSqlPath, 'utf8')
    const statements = ddl
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)

    for (const stmt of statements) {
      await this.pool.query(stmt)
    }

    try {
      await this.pool.execute(
        'ALTER TABLE News MODIFY COLUMN excerptFr VARCHAR(512) NOT NULL, MODIFY COLUMN excerptEn VARCHAR(512) NOT NULL',
      )
    } catch {
      // Safe fallback if ALTER privilege is restricted on existing DB user
    }

    await this.seedIfEmpty()
  }

  private async seedIfEmpty(): Promise<void> {
    const catalog = loadCatalog()
    const [svcRows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM Service')
    if (Number(svcRows[0]?.cnt ?? 0) === 0) {
      for (const s of catalog.services) {
        await this.pool.execute(
          `INSERT INTO Service (id, slug, category, titleFr, titleEn, summaryFr, summaryEn, descriptionFr, descriptionEn, audienceFr, audienceEn, outcomesFr, outcomesEn, isActive, ctaLabelFr, ctaLabelEn)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            s.id,
            s.slug,
            s.category,
            s.titleFr,
            s.titleEn,
            s.summaryFr,
            s.summaryEn,
            s.descriptionFr,
            s.descriptionEn,
            s.audienceFr,
            s.audienceEn,
            s.outcomesFr,
            s.outcomesEn,
            s.isActive ? 1 : 0,
            s.ctaLabelFr,
            s.ctaLabelEn,
          ],
        )
      }
    }

    const [newsRows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM News')
    if (Number(newsRows[0]?.cnt ?? 0) === 0) {
      for (const n of catalog.news) {
        await this.pool.execute(
          `INSERT INTO News (id, slug, rubric, type, format, titleFr, titleEn, excerptFr, excerptEn, bodyFr, bodyEn, authorFr, authorEn, coverTone, isFeatured, isPublished, publishedAt, youtubeUrl, imageUrl, views, clicks)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            n.id,
            n.slug,
            n.rubric,
            n.type,
            n.format ?? 'article',
            n.titleFr,
            n.titleEn,
            n.excerptFr,
            n.excerptEn,
            n.bodyFr,
            n.bodyEn,
            n.authorFr,
            n.authorEn,
            n.coverTone ?? 'teal',
            n.isFeatured ? 1 : 0,
            n.isPublished ? 1 : 0,
            toMysqlDate(n.publishedAt),
            n.youtubeUrl ?? null,
            n.imageUrl ?? null,
            n.views ?? 0,
            n.clicks ?? 0,
          ],
        )
      }
    }

    const [teamRows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM TeamMember')
    if (Number(teamRows[0]?.cnt ?? 0) === 0) {
      const team = defaultTeamMembers(new Date().toISOString())
      for (const m of team) {
        await this.pool.execute(
          `INSERT INTO TeamMember (id, name, role, photoUrl, bio, sortOrder) VALUES (?, ?, ?, ?, ?, ?)`,
          [m.id, m.name, m.role, m.photoUrl, m.bio, m.sortOrder],
        )
      }
    }
  }

  async ping(): Promise<boolean> {
    await this.pool.query('SELECT 1')
    return true
  }

  async listActiveServices(): Promise<ServiceRecord[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM Service WHERE isActive = 1 ORDER BY createdAt ASC',
    )
    return rows.map(mapService)
  }

  async getActiveServiceBySlug(slug: string): Promise<ServiceRecord | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM Service WHERE slug = ? AND isActive = 1 LIMIT 1',
      [slug],
    )
    return rows[0] ? mapService(rows[0]) : null
  }

  async listPublishedNews(filter?: NewsFilter): Promise<NewsRecord[]> {
    const conditions = ['isPublished = 1']
    const params: (string | number | boolean | null)[] = []
    if (filter?.type) {
      conditions.push('type = ?')
      params.push(filter.type)
    }
    if (filter?.rubric) {
      conditions.push('rubric = ?')
      params.push(filter.rubric)
    }
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT * FROM News WHERE ${conditions.join(' AND ')} ORDER BY publishedAt DESC, createdAt DESC`,
      params,
    )
    return rows.map(mapNews)
  }

  async listAllNews(): Promise<NewsRecord[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM News ORDER BY publishedAt DESC, createdAt DESC',
    )
    return rows.map(mapNews)
  }

  async getPublishedNewsBySlug(slug: string): Promise<NewsRecord | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM News WHERE slug = ? AND isPublished = 1 LIMIT 1',
      [slug],
    )
    return rows[0] ? mapNews(rows[0]) : null
  }

  private async resolveUniqueSlug(rawSlug?: string): Promise<string> {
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
    while (suffix <= 50) {
      const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT id FROM News WHERE slug = ? LIMIT 1', [candidate])
      if (rows.length === 0) return candidate
      candidate = `${base.slice(0, 170)}-${suffix}`
      suffix += 1
    }
    return `${base.slice(0, 160)}-${Date.now().toString(36)}`
  }

  async createNews(input: Partial<NewsRecord>): Promise<NewsRecord> {
    const id = input.id || newId()
    const slug = await this.resolveUniqueSlug(input.slug || input.titleFr)
    const isPublished = input.isPublished ?? false
    const publishedAt = toMysqlDate(input.publishedAt ?? (isPublished ? new Date().toISOString() : null))

    await this.pool.execute(
      `INSERT INTO News (id, slug, rubric, type, format, titleFr, titleEn, excerptFr, excerptEn, bodyFr, bodyEn, authorFr, authorEn, coverTone, isFeatured, isPublished, publishedAt, youtubeUrl, imageUrl, views, clicks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
      [
        id,
        slug,
        input.rubric || 'articles',
        input.type || 'story',
        input.format || 'article',
        input.titleFr || '',
        input.titleEn || input.titleFr || '',
        (input.excerptFr || '').slice(0, 512),
        (input.excerptEn || input.excerptFr || '').slice(0, 512),
        input.bodyFr || '',
        input.bodyEn || input.bodyFr || '',
        input.authorFr || 'Rédaction 9G MÉDIA',
        input.authorEn || input.authorFr || '9G Newsroom',
        input.coverTone || 'teal',
        input.isFeatured ? 1 : 0,
        isPublished ? 1 : 0,
        publishedAt,
        input.youtubeUrl || null,
        input.imageUrl || null,
      ],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM News WHERE id = ? LIMIT 1', [id])
    if (!rows[0]) throw notFound('Article introuvable')
    return mapNews(rows[0])
  }

  async updateNews(id: string, input: Partial<NewsRecord>): Promise<NewsRecord> {
    const [existing] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM News WHERE id = ? LIMIT 1', [id])
    if (!existing[0]) throw notFound('Article introuvable')
    const cur = mapNews(existing[0])

    const nextSlug = (input.slug ?? cur.slug).slice(0, 191)
    if (nextSlug !== cur.slug) {
      const [dup] = await this.pool.execute<RowDataPacket[]>(
        'SELECT id FROM News WHERE slug = ? AND id <> ? LIMIT 1',
        [nextSlug, id],
      )
      if (dup.length > 0) {
        throw conflict('Un autre article utilise déjà ce lien (slug).')
      }
    }

    const isPublished = input.isPublished ?? cur.isPublished
    const publishedAt =
      input.publishedAt !== undefined
        ? toMysqlDate(input.publishedAt)
        : toMysqlDate(cur.publishedAt ?? (isPublished ? new Date().toISOString() : null))

    await this.pool.execute(
      `UPDATE News SET
        slug = ?, rubric = ?, type = ?, format = ?,
        titleFr = ?, titleEn = ?, excerptFr = ?, excerptEn = ?,
        bodyFr = ?, bodyEn = ?, authorFr = ?, authorEn = ?,
        coverTone = ?, isFeatured = ?, isPublished = ?, publishedAt = ?,
        youtubeUrl = ?, imageUrl = ?
       WHERE id = ?`,
      [
        nextSlug,
        input.rubric ?? cur.rubric,
        input.type ?? cur.type,
        input.format ?? cur.format,
        input.titleFr ?? cur.titleFr,
        input.titleEn ?? cur.titleEn,
        (input.excerptFr ?? cur.excerptFr).slice(0, 512),
        (input.excerptEn ?? cur.excerptEn).slice(0, 512),
        input.bodyFr ?? cur.bodyFr,
        input.bodyEn ?? cur.bodyEn,
        input.authorFr ?? cur.authorFr,
        input.authorEn ?? cur.authorEn,
        input.coverTone ?? cur.coverTone,
        (input.isFeatured ?? cur.isFeatured) ? 1 : 0,
        isPublished ? 1 : 0,
        publishedAt,
        (input.youtubeUrl !== undefined ? input.youtubeUrl : cur.youtubeUrl) ?? null,
        (input.imageUrl !== undefined ? input.imageUrl : cur.imageUrl) ?? null,
        id,
      ],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM News WHERE id = ? LIMIT 1', [id])
    return mapNews(rows[0] as RowDataPacket)
  }

  async deleteNews(id: string): Promise<void> {
    const [result] = await this.pool.execute('DELETE FROM News WHERE id = ?', [id])
    const affected = (result as { affectedRows?: number }).affectedRows ?? 0
    if (affected === 0) throw notFound('Article introuvable')
  }

  async deleteAllNews(): Promise<number> {
    const [result] = await this.pool.execute('DELETE FROM News')
    return (result as { affectedRows?: number }).affectedRows ?? 0
  }

  async incrementNewsViewsBySlug(slug: string): Promise<number> {
    await this.pool.execute('UPDATE News SET views = views + 1 WHERE slug = ?', [slug])
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT views FROM News WHERE slug = ? LIMIT 1', [slug])
    return Number(rows[0]?.views ?? 0)
  }

  async incrementNewsClicksBySlug(slug: string): Promise<number> {
    await this.pool.execute('UPDATE News SET clicks = clicks + 1 WHERE slug = ?', [slug])
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT clicks FROM News WHERE slug = ? LIMIT 1', [slug])
    return Number(rows[0]?.clicks ?? 0)
  }

  async createBooking(input: CreateBookingInput) {
    const service = await this.getActiveServiceBySlug(input.serviceSlug)
    if (!service) throw notFound('Service introuvable ou inactif')

    const email = input.email.toLowerCase()
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const [dups] = await this.pool.execute<RowDataPacket[]>(
      'SELECT id FROM Booking WHERE email = ? AND serviceId = ? AND createdAt > ? LIMIT 1',
      [email, service.id, since],
    )
    if (dups.length > 0) {
      throw conflict('Une demande pour ce service a déjà été envoyée avec cet e-mail au cours des dernières 24 heures.')
    }

    const id = newId()
    const reference = makeBookingReference()
    await this.pool.execute(
      `INSERT INTO Booking (id, reference, serviceId, fullName, email, phone, country, profile, sector, message, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      [
        id,
        reference,
        service.id,
        input.fullName,
        email,
        input.phone ?? null,
        input.country,
        input.profile,
        input.sector ?? null,
        input.message,
      ],
    )

    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM Booking WHERE id = ? LIMIT 1', [id])
    const b = rows[0] as RowDataPacket
    return {
      id: String(b.id),
      reference: String(b.reference),
      serviceId: String(b.serviceId),
      fullName: String(b.fullName),
      email: String(b.email),
      phone: b.phone ? String(b.phone) : null,
      country: String(b.country),
      profile: String(b.profile) as BookingRecord['profile'],
      sector: b.sector ? String(b.sector) : null,
      message: String(b.message),
      status: String(b.status) as BookingStatus,
      createdAt: toIso(b.createdAt),
      serviceTitleFr: service.titleFr,
      serviceTitleEn: service.titleEn,
    }
  }

  async getBookingByReference(reference: string) {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT b.*, s.titleFr AS serviceTitleFr, s.titleEn AS serviceTitleEn
       FROM Booking b JOIN Service s ON s.id = b.serviceId
       WHERE b.reference = ? LIMIT 1`,
      [reference],
    )
    const r = rows[0]
    if (!r) return null
    return {
      id: String(r.id),
      reference: String(r.reference),
      serviceId: String(r.serviceId),
      fullName: String(r.fullName),
      email: String(r.email),
      phone: r.phone ? String(r.phone) : null,
      country: String(r.country),
      profile: String(r.profile) as BookingRecord['profile'],
      sector: r.sector ? String(r.sector) : null,
      message: String(r.message),
      status: String(r.status) as BookingStatus,
      createdAt: toIso(r.createdAt),
      serviceTitleFr: String(r.serviceTitleFr),
      serviceTitleEn: String(r.serviceTitleEn),
    }
  }

  async listBookings() {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT b.*, s.titleFr AS serviceTitleFr, s.slug AS serviceSlug
       FROM Booking b JOIN Service s ON s.id = b.serviceId
       ORDER BY b.createdAt DESC`,
    )
    return rows.map((r) => ({
      id: String(r.id),
      reference: String(r.reference),
      serviceId: String(r.serviceId),
      fullName: String(r.fullName),
      email: String(r.email),
      phone: r.phone ? String(r.phone) : null,
      country: String(r.country),
      profile: String(r.profile) as BookingRecord['profile'],
      sector: r.sector ? String(r.sector) : null,
      message: String(r.message),
      status: String(r.status) as BookingStatus,
      createdAt: toIso(r.createdAt),
      serviceTitleFr: String(r.serviceTitleFr),
      serviceSlug: String(r.serviceSlug),
    }))
  }

  async updateBookingStatus(reference: string, status: BookingStatus): Promise<BookingRecord> {
    const [res] = await this.pool.execute('UPDATE Booking SET status = ? WHERE reference = ?', [status, reference])
    if (((res as { affectedRows?: number }).affectedRows ?? 0) === 0) throw notFound('Réservation introuvable')
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM Booking WHERE reference = ? LIMIT 1', [reference])
    const r = rows[0] as RowDataPacket
    return {
      id: String(r.id),
      reference: String(r.reference),
      serviceId: String(r.serviceId),
      fullName: String(r.fullName),
      email: String(r.email),
      phone: r.phone ? String(r.phone) : null,
      country: String(r.country),
      profile: String(r.profile) as BookingRecord['profile'],
      sector: r.sector ? String(r.sector) : null,
      message: String(r.message),
      status: String(r.status) as BookingStatus,
      createdAt: toIso(r.createdAt),
    }
  }

  async deleteBooking(reference: string): Promise<void> {
    const [res] = await this.pool.execute('DELETE FROM Booking WHERE reference = ?', [reference])
    if (((res as { affectedRows?: number }).affectedRows ?? 0) === 0) throw notFound('Réservation introuvable')
  }

  async subscribe(email: string, source: string): Promise<{ created: boolean }> {
    const normalized = email.toLowerCase().trim()
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT id, isActive FROM Subscriber WHERE email = ? LIMIT 1', [normalized])
    if (rows[0]) {
      if (!rows[0].isActive) {
        await this.pool.execute('UPDATE Subscriber SET isActive = 1, consentAt = ?, source = ? WHERE id = ?', [
          new Date(),
          source,
          rows[0].id,
        ])
      }
      return { created: false }
    }
    await this.pool.execute('INSERT INTO Subscriber (id, email, consentAt, source, isActive) VALUES (?, ?, ?, ?, 1)', [
      newId(),
      normalized,
      new Date(),
      source,
    ])
    return { created: true }
  }

  async listSubscribers(): Promise<SubscriberRecord[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM Subscriber WHERE isActive = 1 ORDER BY createdAt DESC',
    )
    return rows.map((r) => ({
      id: String(r.id),
      email: String(r.email),
      consentAt: toIso(r.consentAt),
      source: String(r.source),
      isActive: Boolean(r.isActive),
      createdAt: toIso(r.createdAt),
    }))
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
    const [res] = await this.pool.execute('DELETE FROM Subscriber WHERE id = ?', [id])
    if (((res as { affectedRows?: number }).affectedRows ?? 0) === 0) throw notFound('Abonné introuvable')
  }

  async listCampaigns(): Promise<CampaignRecord[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM NewsletterCampaign ORDER BY sentAt DESC')
    return rows.map((r) => ({
      id: String(r.id),
      subject: String(r.subject),
      previewText: r.previewText ? String(r.previewText) : null,
      template: String(r.template),
      body: String(r.body),
      recipientsCount: Number(r.recipientsCount ?? 0),
      sentAt: toIso(r.sentAt),
    }))
  }

  async createCampaign(input: { subject: string; previewText?: string; template: string; body: string }): Promise<CampaignRecord> {
    const [cntRows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM Subscriber WHERE isActive = 1')
    const recipientsCount = Number(cntRows[0]?.cnt ?? 0)
    const id = newId()
    await this.pool.execute(
      `INSERT INTO NewsletterCampaign (id, subject, previewText, template, body, recipientsCount) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, input.subject, input.previewText ?? null, input.template, input.body, recipientsCount],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM NewsletterCampaign WHERE id = ? LIMIT 1', [id])
    const r = rows[0] as RowDataPacket
    return {
      id: String(r.id),
      subject: String(r.subject),
      previewText: r.previewText ? String(r.previewText) : null,
      template: String(r.template),
      body: String(r.body),
      recipientsCount: Number(r.recipientsCount ?? 0),
      sentAt: toIso(r.sentAt),
    }
  }

  async createContact(input: { fullName: string; email: string; subject: string; message: string }): Promise<ContactRecord> {
    const id = newId()
    await this.pool.execute(
      `INSERT INTO ContactMessage (id, fullName, email, subject, message) VALUES (?, ?, ?, ?, ?)`,
      [id, input.fullName, input.email.toLowerCase(), input.subject, input.message],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM ContactMessage WHERE id = ? LIMIT 1', [id])
    const r = rows[0] as RowDataPacket
    return {
      id: String(r.id),
      fullName: String(r.fullName),
      email: String(r.email),
      subject: String(r.subject),
      message: String(r.message),
      createdAt: toIso(r.createdAt),
    }
  }

  async listTeamMembers(): Promise<TeamMemberRecord[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM TeamMember ORDER BY sortOrder ASC, createdAt ASC',
    )
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      role: String(r.role),
      photoUrl: String(r.photoUrl),
      bio: r.bio ? String(r.bio) : null,
      sortOrder: Number(r.sortOrder ?? 0),
      createdAt: toIso(r.createdAt),
      updatedAt: toIso(r.updatedAt),
    }))
  }

  async createTeamMember(input: { name: string; role: string; photoUrl: string; bio?: string }): Promise<TeamMemberRecord> {
    const id = newId()
    await this.pool.execute(
      `INSERT INTO TeamMember (id, name, role, photoUrl, bio, sortOrder) VALUES (?, ?, ?, ?, ?, 99)`,
      [id, input.name, input.role, input.photoUrl, input.bio ?? null],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM TeamMember WHERE id = ? LIMIT 1', [id])
    const r = rows[0] as RowDataPacket
    return {
      id: String(r.id),
      name: String(r.name),
      role: String(r.role),
      photoUrl: String(r.photoUrl),
      bio: r.bio ? String(r.bio) : null,
      sortOrder: Number(r.sortOrder ?? 0),
      createdAt: toIso(r.createdAt),
      updatedAt: toIso(r.updatedAt),
    }
  }

  async updateTeamMember(id: string, input: Partial<{ name: string; role: string; photoUrl: string; bio: string }>): Promise<TeamMemberRecord> {
    const [existing] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM TeamMember WHERE id = ? LIMIT 1', [id])
    if (!existing[0]) throw notFound('Membre introuvable')
    const cur = existing[0]
    await this.pool.execute(
      `UPDATE TeamMember SET name = ?, role = ?, photoUrl = ?, bio = ? WHERE id = ?`,
      [
        input.name ?? cur.name,
        input.role ?? cur.role,
        input.photoUrl ?? cur.photoUrl,
        input.bio !== undefined ? input.bio : cur.bio,
        id,
      ],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM TeamMember WHERE id = ? LIMIT 1', [id])
    const r = rows[0] as RowDataPacket
    return {
      id: String(r.id),
      name: String(r.name),
      role: String(r.role),
      photoUrl: String(r.photoUrl),
      bio: r.bio ? String(r.bio) : null,
      sortOrder: Number(r.sortOrder ?? 0),
      createdAt: toIso(r.createdAt),
      updatedAt: toIso(r.updatedAt),
    }
  }

  async deleteTeamMember(id: string): Promise<void> {
    const [res] = await this.pool.execute('DELETE FROM TeamMember WHERE id = ?', [id])
    if (((res as { affectedRows?: number }).affectedRows ?? 0) === 0) throw notFound('Membre introuvable')
  }

  async registerUser(input: { name: string; email: string; passwordHash: string; avatar: string }): Promise<PublicUser> {
    const email = input.email.toLowerCase().trim()
    const [existing] = await this.pool.execute<RowDataPacket[]>('SELECT id FROM User WHERE email = ? LIMIT 1', [email])
    if (existing.length > 0) throw conflict('Un compte existe déjà avec cette adresse e-mail.')

    const id = newId()
    await this.pool.execute(
      `INSERT INTO User (id, name, email, passwordHash, avatar, role) VALUES (?, ?, ?, ?, ?, 'reader')`,
      [id, input.name.trim(), email, input.passwordHash, input.avatar],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT id, name, email, avatar, role, createdAt FROM User WHERE id = ? LIMIT 1',
      [id],
    )
    const r = rows[0] as RowDataPacket
    return {
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      avatar: String(r.avatar),
      role: String(r.role),
      createdAt: toIso(r.createdAt),
    }
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM User WHERE email = ? LIMIT 1', [
      email.toLowerCase().trim(),
    ])
    const r = rows[0]
    if (!r) return null
    return {
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      passwordHash: String(r.passwordHash),
      avatar: String(r.avatar),
      role: String(r.role),
      createdAt: toIso(r.createdAt),
    }
  }

  async findUserById(id: string): Promise<PublicUser | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT id, name, email, avatar, role, createdAt FROM User WHERE id = ? LIMIT 1',
      [id],
    )
    const r = rows[0]
    if (!r) return null
    return {
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      avatar: String(r.avatar),
      role: String(r.role),
      createdAt: toIso(r.createdAt),
    }
  }

  async getArticleLikes(articleSlug: string, clientKey?: string): Promise<{ count: number; isLiked: boolean }> {
    const [cntRows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM ArticleLike WHERE articleSlug = ?',
      [articleSlug],
    )
    let isLiked = false
    if (clientKey) {
      const [likedRows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT 1 FROM ArticleLike WHERE articleSlug = ? AND clientKey = ? LIMIT 1',
        [articleSlug, clientKey],
      )
      isLiked = likedRows.length > 0
    }
    return { count: Number(cntRows[0]?.cnt ?? 0), isLiked }
  }

  async toggleArticleLike(articleSlug: string, clientKey: string): Promise<{ count: number; isLiked: boolean }> {
    const [existing] = await this.pool.execute<RowDataPacket[]>(
      'SELECT 1 FROM ArticleLike WHERE articleSlug = ? AND clientKey = ? LIMIT 1',
      [articleSlug, clientKey],
    )
    let isLiked: boolean
    if (existing.length > 0) {
      await this.pool.execute('DELETE FROM ArticleLike WHERE articleSlug = ? AND clientKey = ?', [articleSlug, clientKey])
      isLiked = false
    } else {
      await this.pool.execute('INSERT INTO ArticleLike (articleSlug, clientKey) VALUES (?, ?)', [articleSlug, clientKey])
      isLiked = true
    }
    const [cntRows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM ArticleLike WHERE articleSlug = ?',
      [articleSlug],
    )
    return { count: Number(cntRows[0]?.cnt ?? 0), isLiked }
  }

  async listComments(articleSlug: string): Promise<CommentRecord[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM Comment WHERE articleSlug = ? ORDER BY createdAt DESC',
      [articleSlug],
    )
    return rows.map((r) => ({
      id: String(r.id),
      articleSlug: String(r.articleSlug),
      userId: r.userId ? String(r.userId) : null,
      authorName: String(r.authorName),
      authorEmail: String(r.authorEmail),
      authorAvatar: String(r.authorAvatar),
      content: String(r.content),
      createdAt: toIso(r.createdAt),
    }))
  }

  async createComment(input: {
    articleSlug: string
    userId?: string
    authorName: string
    authorEmail: string
    authorAvatar: string
    content: string
  }): Promise<CommentRecord> {
    const id = newId()
    await this.pool.execute(
      `INSERT INTO Comment (id, articleSlug, userId, authorName, authorEmail, authorAvatar, content) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, input.articleSlug, input.userId ?? null, input.authorName, input.authorEmail, input.authorAvatar, input.content.trim()],
    )
    const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT * FROM Comment WHERE id = ? LIMIT 1', [id])
    const r = rows[0] as RowDataPacket
    return {
      id: String(r.id),
      articleSlug: String(r.articleSlug),
      userId: r.userId ? String(r.userId) : null,
      authorName: String(r.authorName),
      authorEmail: String(r.authorEmail),
      authorAvatar: String(r.authorAvatar),
      content: String(r.content),
      createdAt: toIso(r.createdAt),
    }
  }
}
