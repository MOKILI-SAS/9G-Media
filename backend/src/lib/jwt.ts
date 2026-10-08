import jwt from 'jsonwebtoken'
import type { Env } from '../infra/env.js'
import { unauthorized } from '../infra/errors.js'

export function signAdminToken(env: Env): string {
  return jwt.sign({ role: 'admin' }, env.JWT_SECRET, { expiresIn: '12h' })
}

export function verifyAdminToken(token: string, env: Env): any {
  try {
    return jwt.verify(token, env.JWT_SECRET)
  } catch {
    throw unauthorized()
  }
}
