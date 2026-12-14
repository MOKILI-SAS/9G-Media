import { Router } from 'express'
import type { Env } from '../../infra/env.js'
import { notFound, unauthorized } from '../../infra/errors.js'
import type { DataStore } from '../../infra/storeTypes.js'
import { verifyUserToken } from '../../lib/jwt.js'
import { resolveLang } from '../../lib/lang.js'
import { presentNews } from '../../lib/presenters.js'
import { commentBodySchema, newsQuerySchema } from '../../lib/schemas.js'

function resolveClientKey(req: { header: (name: string) => string | undefined; ip?: string }, env: Env): string {
  const auth = req.header('Authorization')
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const user = verifyUserToken(auth.substring(7), env)
      return `user:${user.sub}`
    } catch {
      // ignore invalid bearer on anonymous like read/toggle
    }
  }
  const clientHeader = req.header('x-client-id')?.trim()
  if (clientHeader && /^[a-zA-Z0-9_-]{8,64}$/.test(clientHeader)) {
    return `cid:${clientHeader}`
  }
  return `ip:${req.ip ?? 'anon'}`
}

export function newsRouter(store: DataStore, env: Env): Router {
  const router = Router()

  router.get('/', async (req, res, next) => {
    try {
      const query = newsQuerySchema.parse(req.query)
      const lang = resolveLang(req)
      const rows = await store.listPublishedNews({ type: query.type, rubric: query.rubric })
      res.json({ data: rows.map((n) => presentNews(n, lang)) })
    } catch (err) {
      next(err)
    }
  })

  router.get('/:slug', async (req, res, next) => {
    try {
      const slug = req.params['slug'] ?? ''
      const row = await store.getPublishedNewsBySlug(slug)
      if (!row) throw notFound('Article introuvable')
      res.json({ data: presentNews(row, resolveLang(req)) })
    } catch (err) {
      next(err)
    }
  })

  router.post('/:slug/view', async (req, res, next) => {
    try {
      const slug = req.params['slug'] ?? ''
      const views = await store.incrementNewsViewsBySlug(slug)
      res.json({ data: { views } })
    } catch (err) {
      next(err)
    }
  })

  router.post('/:slug/click', async (req, res, next) => {
    try {
      const slug = req.params['slug'] ?? ''
      const clicks = await store.incrementNewsClicksBySlug(slug)
      res.json({ data: { clicks } })
    } catch (err) {
      next(err)
    }
  })

  router.get('/:slug/likes', async (req, res, next) => {
    try {
      const slug = req.params['slug'] ?? ''
      const clientKey = resolveClientKey(req, env)
      const data = await store.getArticleLikes(slug, clientKey)
      res.json({ data })
    } catch (err) {
      next(err)
    }
  })

  router.post('/:slug/like', async (req, res, next) => {
    try {
      const slug = req.params['slug'] ?? ''
      const clientKey = resolveClientKey(req, env)
      const data = await store.toggleArticleLike(slug, clientKey)
      res.json({ data })
    } catch (err) {
      next(err)
    }
  })

  router.get('/:slug/comments', async (req, res, next) => {
    try {
      const slug = req.params['slug'] ?? ''
      const rows = await store.listComments(slug)
      res.json({
        data: rows.map((c) => ({
          id: c.id,
          articleId: c.articleSlug,
          authorName: c.authorName,
          authorAvatar: c.authorAvatar,
          content: c.content,
          createdAt: c.createdAt,
        })),
      })
    } catch (err) {
      next(err)
    }
  })

  router.post('/:slug/comments', async (req, res, next) => {
    try {
      const auth = req.header('Authorization')
      if (!auth || !auth.startsWith('Bearer ')) {
        throw unauthorized('Veuillez vous connecter pour publier un commentaire.')
      }
      const payload = verifyUserToken(auth.substring(7), env)
      const user = await store.findUserById(payload.sub)
      if (!user) throw unauthorized('Session invalide.')

      const body = commentBodySchema.parse(req.body)
      const slug = req.params['slug'] ?? ''
      const created = await store.createComment({
        articleSlug: slug,
        userId: user.id,
        authorName: user.name,
        authorEmail: user.email,
        authorAvatar: user.avatar,
        content: body.content,
      })
      res.status(201).json({
        data: {
          id: created.id,
          articleId: created.articleSlug,
          authorName: created.authorName,
          authorAvatar: created.authorAvatar,
          content: created.content,
          createdAt: created.createdAt,
        },
      })
    } catch (err) {
      next(err)
    }
  })

  return router
}
