import { Router } from 'express'
import crypto from 'node:crypto'
import type { Env } from '../../infra/env.js'
import { unauthorized } from '../../infra/errors.js'
import type { DataStore } from '../../infra/storeTypes.js'
import { maskEmail } from '../../lib/ids.js'

export function adminRouter(store: DataStore, env: Env): Router {
  const router = Router()
  router.use((req, _res, next) => {
    const key = req.header('x-admin-key')
    if (!key) {
      next(unauthorized())
      return
    }
    try {
      const valid = crypto.timingSafeEqual(Buffer.from(key), Buffer.from(env.ADMIN_API_KEY))
      if (!valid) {
        next(unauthorized())
        return
      }
    } catch {
      // Buffer length mismatch throws an error
      next(unauthorized())
      return
    }
    next()
  })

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

  return router
}
