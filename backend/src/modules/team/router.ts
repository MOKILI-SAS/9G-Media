import { Router } from 'express'
import type { DataStore } from '../../infra/storeTypes.js'

export function teamRouter(store: DataStore): Router {
  const router = Router()

  router.get('/', async (_req, res, next) => {
    try {
      const rows = await store.listTeamMembers()
      res.json({ data: rows })
    } catch (err) {
      next(err)
    }
  })

  return router
}
