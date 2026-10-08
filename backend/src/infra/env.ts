import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DB_DRIVER: z.enum(['mysql', 'file']).default('file'),
  DATABASE_URL: z.string().optional(),
  FRONTEND_ORIGIN: z.string().url().default('http://localhost:5173'),
  ADMIN_API_KEY: z.string().min(8),
  JWT_SECRET: z.string().min(16).default('change-me-jwt-secret-very-long'),
  CONTACT_INBOX: z.string().email().default('contact@9gmedias.cd'),
})

export type Env = z.infer<typeof envSchema>

export function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env)
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
    throw new Error(`Invalid environment: ${issues}`)
  }
  const env = parsed.data
  if (env.DB_DRIVER === 'mysql' && !env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required when DB_DRIVER=mysql')
  }
  return env
}

