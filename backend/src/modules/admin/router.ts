import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express, { Router } from 'express'
import type { Env } from '../../infra/env.js'
import { badRequest, unauthorized } from '../../infra/errors.js'
import type { DataStore } from '../../infra/storeTypes.js'
import { safeEqual, verifyPassword } from '../../lib/crypto.js'
import { maskEmail, newId } from '../../lib/ids.js'
import { signAdminToken, verifyAdminToken } from '../../lib/jwt.js'
import {
  adminNewsCreateSchema,
  adminNewsUpdateSchema,
  bookingStatusSchema,
  campaignBodySchema,
  newsletterBatchSchema,
  teamMemberBodySchema,
  uploadImageSchema,
} from '../../lib/schemas.js'

const here = path.dirname(fileURLToPath(import.meta.url))
export const uploadsDir = path.resolve(here, '../../../uploads')

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

function hasValidImageMagicBytes(buf: Buffer, contentType: string): boolean {
  if (buf.length < 12) return false
  if (contentType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  }
  if (contentType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
  }
  if (contentType === 'image/gif') {
    const header = buf.subarray(0, 6).toString('ascii')
    return header === 'GIF87a' || header === 'GIF89a'
  }
  if (contentType === 'image/webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP'
  }
  return false
}

export function adminRouter(store: DataStore, env: Env): Router {
  const router = Router()

  router.post('/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''

    if (!email || !password) throw unauthorized('Identifiants requis.')

    const expectedEmail = env.ADMIN_EMAIL.trim().toLowerCase()
    const emailMatches = safeEqual(email, expectedEmail)

    let passwordMatches = false
    if (env.ADMIN_PASSWORD_HASH) {
      passwordMatches = verifyPassword(password, env.ADMIN_PASSWORD_HASH)
    } else if (env.ADMIN_PASSWORD) {
      passwordMatches = safeEqual(password, env.ADMIN_PASSWORD)
    } else {
      passwordMatches = safeEqual(password, env.ADMIN_API_KEY)
    }

    if (!emailMatches || !passwordMatches) {
      throw unauthorized('Identifiant ou mot de passe incorrect.')
    }

    const token = signAdminToken(env, expectedEmail)
    res.json({ data: { token, email: expectedEmail } })
  })

  router.use((req, _res, next) => {
    const auth = req.header('Authorization')
    if (!auth || !auth.startsWith('Bearer ')) {
      next(unauthorized())
      return
    }
    const token = auth.substring(7)
    try {
      verifyAdminToken(token, env)
      next()
    } catch {
      next(unauthorized())
    }
  })

  // MEDIA UPLOAD (max 5 MB, magic-byte checked, stored on disk)
  router.post('/upload', express.json({ limit: '8mb' }), async (req, res, next) => {
    try {
      const parsed = uploadImageSchema.parse(req.body)
      const ext = MIME_TO_EXT[parsed.contentType]
      if (!ext) throw badRequest('Format image non supporté.')

      const cleanBase64 = parsed.dataBase64.replace(/^data:[^;]+;base64,/, '')
      const buffer = Buffer.from(cleanBase64, 'base64')
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        throw badRequest('Taille image invalide (max 5 Mo).')
      }
      if (!hasValidImageMagicBytes(buffer, parsed.contentType)) {
        throw badRequest('Signature binaire du fichier invalide.')
      }

      mkdirSync(uploadsDir, { recursive: true })
      const safeName = `${Date.now()}-${newId().slice(0, 8)}.${ext}`
      writeFileSync(path.join(uploadsDir, safeName), buffer)

      res.status(201).json({
        data: {
          url: `/api/v1/media?f=${encodeURIComponent(safeName)}`,
          legacyUrl: `/uploads/${safeName}`,
          filename: safeName,
        },
      })
    } catch (err) {
      next(err)
    }
  })

  // BOOKINGS CRUD
  router.get('/bookings', async (_req, res, next) => {
    try {
      const rows = await store.listBookings()
      res.json({
        data: rows.map((b) => ({
          ...b,
          email: maskEmail(b.email),
        })),
      })
    } catch (err) {
      next(err)
    }
  })

  router.get('/bookings/:reference', async (req, res, next) => {
    try {
      const reference = req.params['reference'] ?? ''
      const row = await store.getBookingByReference(reference)
      if (!row) {
        res.status(404).json({ code: 'NOT_FOUND', message: 'Dossier introuvable' })
        return
      }
      res.json({
        data: {
          ...row,
          email: maskEmail(row.email),
        },
      })
    } catch (err) {
      next(err)
    }
  })

  router.patch('/bookings/:reference', async (req, res, next) => {
    try {
      const reference = req.params['reference'] ?? ''
      const body = bookingStatusSchema.parse(req.body)
      const updated = await store.updateBookingStatus(reference, body.status)
      res.json({ data: updated })
    } catch (err) {
      next(err)
    }
  })

  router.delete('/bookings/:reference', async (req, res, next) => {
    try {
      const reference = req.params['reference'] ?? ''
      await store.deleteBooking(reference)
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  })

  // NEWS CRUD (with full metrics views/clicks & Zod validation)
  router.get('/news', async (_req, res, next) => {
    try {
      const rows = await store.listAllNews()
      res.json({ data: rows })
    } catch (err) {
      next(err)
    }
  })

  router.post('/news', async (req, res, next) => {
    try {
      const body = adminNewsCreateSchema.parse(req.body)
      const row = await store.createNews(body)
      res.status(201).json({ data: row })
    } catch (err) {
      next(err)
    }
  })

  router.put('/news/:id', async (req, res, next) => {
    try {
      const body = adminNewsUpdateSchema.parse(req.body)
      const row = await store.updateNews(req.params.id ?? '', body)
      res.json({ data: row })
    } catch (err) {
      next(err)
    }
  })

  router.delete('/news', async (_req, res, next) => {
    try {
      const deletedCount = await store.deleteAllNews()
      res.json({ data: { deletedCount } })
    } catch (err) {
      next(err)
    }
  })

  router.delete('/news/:id', async (req, res, next) => {
    try {
      await store.deleteNews(req.params.id ?? '')
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  })

  // SUBSCRIBERS & CAMPAIGNS
  router.get('/subscribers', async (_req, res, next) => {
    try {
      const rows = await store.listSubscribers()
      res.json({ data: rows })
    } catch (err) {
      next(err)
    }
  })

  router.post('/subscribers/batch', async (req, res, next) => {
    try {
      const body = newsletterBatchSchema.parse(req.body)
      const result = await store.importSubscribersBatch(body.emails, body.source ?? 'Import CMS')
      res.status(201).json({ data: result })
    } catch (err) {
      next(err)
    }
  })

  router.delete('/subscribers/:id', async (req, res, next) => {
    try {
      await store.deleteSubscriber(req.params.id ?? '')
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  })

  router.get('/campaigns', async (_req, res, next) => {
    try {
      const rows = await store.listCampaigns()
      res.json({ data: rows })
    } catch (err) {
      next(err)
    }
  })

  router.post('/campaigns', async (req, res, next) => {
    try {
      const body = campaignBodySchema.parse(req.body)
      const created = await store.createCampaign(body)
      res.status(201).json({ data: created })
    } catch (err) {
      next(err)
    }
  })

  // TEAM CRUD
  router.post('/team', async (req, res, next) => {
    try {
      const body = teamMemberBodySchema.parse(req.body)
      const created = await store.createTeamMember(body)
      res.status(201).json({ data: created })
    } catch (err) {
      next(err)
    }
  })

  router.put('/team/:id', async (req, res, next) => {
    try {
      const body = teamMemberBodySchema.partial().parse(req.body)
      const updated = await store.updateTeamMember(req.params.id ?? '', body)
      res.json({ data: updated })
    } catch (err) {
      next(err)
    }
  })

  router.delete('/team/:id', async (req, res, next) => {
    try {
      await store.deleteTeamMember(req.params.id ?? '')
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  })

  return router
}
