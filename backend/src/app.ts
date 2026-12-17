import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import morgan from 'morgan'
import { ZodError } from 'zod'
import type { Env } from './infra/env.js'
import { parseAllowedOrigins } from './infra/env.js'
import { HttpError } from './infra/errors.js'
import type { Mailer } from './infra/mailer.js'
import type { DataStore } from './infra/storeTypes.js'
import { adminRouter, uploadsDir } from './modules/admin/router.js'
import { authRouter } from './modules/auth/router.js'
import { bookingsRouter } from './modules/bookings/router.js'
import { contactRouter } from './modules/contact/router.js'
import { healthRouter } from './modules/health/router.js'
import { newsRouter } from './modules/news/router.js'
import { newsletterRouter } from './modules/newsletter/router.js'
import { servicesRouter } from './modules/services/router.js'
import { teamRouter } from './modules/team/router.js'

const STATIC_SITEMAP_PATHS = [
  '/',
  '/articles',
  '/emissions',
  '/recapitulatif',
  '/tasizomo',
  '/ntoki-ya-kongo',
  '/sujet-du-week-end',
  '/decouverte',
  '/documentaire',
  '/portrait',
  '/plateau-des-jeunes',
  '/services',
  '/equipe',
  '/mission',
  '/participer',
  '/contact',
]

function limiter(max: number) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 'RATE_LIMIT', message: 'Trop de tentatives. Réessayez dans quelques minutes.' },
  })
}

export function createApp(store: DataStore, mailer: Mailer, env: Env) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )
  const allowedOrigins = parseAllowedOrigins(env.FRONTEND_ORIGIN)
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true)
          return
        }
        const normalized = origin.replace(/\/$/, '')
        if (allowedOrigins.includes(normalized)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept-Language', 'x-admin-key', 'x-client-id', 'Authorization'],
    }),
  )

  const defaultJson = express.json({ limit: '1mb' })
  app.use((req, res, next) => {
    if (req.path === '/api/v1/admin/upload') {
      next()
      return
    }
    defaultJson(req, res, next)
  })
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'))

  mkdirSync(uploadsDir, { recursive: true })
  app.use('/uploads', express.static(uploadsDir, { maxAge: '30d' }))

  const MEDIA_MIME: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  }
  app.get('/api/v1/media', (req, res) => {
    const raw = typeof req.query['f'] === 'string' ? req.query['f'].trim() : ''
    const safeName = path.basename(raw)
    if (!safeName || safeName !== raw || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      res.status(400).json({ code: 'BAD_REQUEST', message: 'Nom de fichier invalide' })
      return
    }
    const fullPath = path.join(uploadsDir, safeName)
    if (!existsSync(fullPath)) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Média introuvable' })
      return
    }
    const ext = path.extname(safeName).toLowerCase()
    res.setHeader('Content-Type', MEDIA_MIME[ext] ?? 'application/octet-stream')
    res.setHeader('Cache-Control', 'public, max-age=2592000')
    res.send(readFileSync(fullPath))
  })

  app.get('/sitemap.xml', async (_req, res, next) => {
    try {
      const [news, services] = await Promise.all([store.listPublishedNews(), store.listActiveServices()])
      const base = 'https://9gmedia.com'
      const urls: Array<{ loc: string; lastmod?: string; priority: string }> = [
        ...STATIC_SITEMAP_PATHS.map((p) => ({ loc: `${base}${p}`, priority: p === '/' ? '1.0' : '0.8' })),
        ...services.map((s) => ({ loc: `${base}/services/${s.slug}`, priority: '0.7' })),
        ...news.map((n) => ({
          loc: `${base}/lire/${n.slug}`,
          lastmod: (n.updatedAt || n.publishedAt || new Date().toISOString()).slice(0, 10),
          priority: '0.9',
        })),
      ]
      const xml =
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        urls
          .map(
            (u) =>
              `  <url>\n    <loc>${u.loc}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}    <priority>${u.priority}</priority>\n  </url>`,
          )
          .join('\n') +
        `\n</urlset>`
      res.type('application/xml').send(xml)
    } catch (err) {
      next(err)
    }
  })

  app.use('/api/v1/health', healthRouter(store))
  app.use('/api/v1/services', servicesRouter(store))
  app.use('/api/v1/news', newsRouter(store, env))
  app.use('/api/v1/team', teamRouter(store))
  app.use('/api/v1/auth', limiter(30), authRouter(store, env))
  app.use('/api/v1/bookings', limiter(5), bookingsRouter(store, mailer, env.CONTACT_INBOX))
  app.use('/api/v1/newsletter', limiter(5), newsletterRouter(store))
  app.use('/api/v1/contact', limiter(5), contactRouter(store, mailer, env.CONTACT_INBOX))
  app.use('/api/v1/admin', limiter(150), adminRouter(store, env))

  app.use((_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', message: 'Route introuvable' })
  })

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Veuillez vérifier les champs du formulaire.',
        details: err.flatten(),
      })
      return
    }
    if (err instanceof HttpError) {
      res.status(err.status).json({ code: err.code, message: err.message })
      return
    }
    console.error(err)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Une erreur est survenue. Merci de réessayer.' })
  })

  return app
}
