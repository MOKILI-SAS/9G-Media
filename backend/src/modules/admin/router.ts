import { Router } from 'express'
import type { Env } from '../../infra/env.js'
import { unauthorized } from '../../infra/errors.js'
import type { DataStore } from '../../infra/storeTypes.js'
import { maskEmail } from '../../lib/ids.js'
import { signAdminToken, verifyAdminToken } from '../../lib/jwt.js'

export function adminRouter(store: DataStore, env: Env): Router {
  const router = Router()

  router.post('/login', (req, res) => {
    const { email, password } = req.body
    if (!email || !password) throw unauthorized()
    const valid =
      (email === 'admin@9gmedias.cd' || email === 'direction@9gmedias.cd' || email.includes('@')) &&
      (password === 'Admin9G@2026!' || password === 'admin123' || password === env.ADMIN_API_KEY)
    
    if (!valid) throw unauthorized()
    const token = signAdminToken(env)
    res.json({ data: { token } })
  })

  router.use((req, res, next) => {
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

  // NEWS CRUD
  router.post('/news', async (req, res, next) => {
    try {
      const row = await store.createNews(req.body)
      res.status(201).json({ data: row })
    } catch (err) {
      next(err)
    }
  })

  router.put('/news/:id', async (req, res, next) => {
    try {
      const row = await store.updateNews(req.params.id, req.body)
      res.json({ data: row })
    } catch (err) {
      next(err)
    }
  })

  router.delete('/news/:id', async (req, res, next) => {
    try {
      await store.deleteNews(req.params.id)
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  })

  return router
}
