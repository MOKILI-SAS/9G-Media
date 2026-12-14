import jwt from 'jsonwebtoken'
import type { Env } from '../infra/env.js'
import { unauthorized } from '../infra/errors.js'

export interface AdminTokenPayload {
  role: 'admin'
  email: string
}

export interface UserTokenPayload {
  role: 'reader'
  sub: string
  email: string
  name: string
}

export function signAdminToken(env: Env, email: string): string {
  return jwt.sign({ role: 'admin', email }, env.JWT_SECRET, { expiresIn: '12h' })
}

export function verifyAdminToken(token: string, env: Env): AdminTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as Partial<AdminTokenPayload>
    if (decoded.role !== 'admin' || !decoded.email) {
      throw unauthorized()
    }
    return decoded as AdminTokenPayload
  } catch {
    throw unauthorized()
  }
}

export function signUserToken(env: Env, user: { id: string; email: string; name: string }): string {
  return jwt.sign(
    { role: 'reader', sub: user.id, email: user.email, name: user.name },
    env.JWT_SECRET,
    { expiresIn: '30d' },
  )
}

export function verifyUserToken(token: string, env: Env): UserTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as Partial<UserTokenPayload>
    if (decoded.role !== 'reader' || !decoded.sub || !decoded.email) {
      throw unauthorized()
    }
    return decoded as UserTokenPayload
  } catch {
    throw unauthorized()
  }
}
