import { Router } from 'express'
import { DEFAULT_AVATARS } from '../../infra/defaults.js'
import type { Env } from '../../infra/env.js'
import { unauthorized } from '../../infra/errors.js'
import type { DataStore } from '../../infra/storeTypes.js'
import { hashPassword, verifyPassword } from '../../lib/crypto.js'
import { signUserToken, verifyUserToken } from '../../lib/jwt.js'
import { authLoginSchema, authRegisterSchema } from '../../lib/schemas.js'

export function authRouter(store: DataStore, env: Env): Router {
  const router = Router()

  router.post('/register', async (req, res, next) => {
    try {
      const body = authRegisterSchema.parse(req.body)
      const avatar = DEFAULT_AVATARS[Math.floor(Math.random() * DEFAULT_AVATARS.length)] ?? DEFAULT_AVATARS[0]!
      const user = await store.registerUser({
        name: body.name,
        email: body.email,
        passwordHash: hashPassword(body.password),
        avatar,
      })
      const token = signUserToken(env, user)
      res.status(201).json({ data: { token, user } })
    } catch (err) {
      next(err)
    }
  })

  router.post('/login', async (req, res, next) => {
    try {
      const body = authLoginSchema.parse(req.body)
      const user = await store.findUserByEmail(body.email)
      if (!user || !verifyPassword(body.password, user.passwordHash)) {
        throw unauthorized('E-mail ou mot de passe incorrect.')
      }
      const { passwordHash: _pw, ...publicUser } = user
      const token = signUserToken(env, publicUser)
      res.json({ data: { token, user: publicUser } })
    } catch (err) {
      next(err)
    }
  })

  router.get('/me', async (req, res, next) => {
    try {
      const auth = req.header('Authorization')
      if (!auth || !auth.startsWith('Bearer ')) throw unauthorized()
      const payload = verifyUserToken(auth.substring(7), env)
      const user = await store.findUserById(payload.sub)
      if (!user) throw unauthorized()
      res.json({ data: { user } })
    } catch (err) {
      next(err)
    }
  })

  return router
}
