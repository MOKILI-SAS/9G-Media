import { z } from 'zod'

export const profileEnum = z.enum([
  'diaspora',
  'entreprise',
  'institution',
  'createur',
  'partenaire',
  'media',
])

export const rubricEnum = z.enum([
  'recap-semaine',
  'tasizomo',
  'ntoki-ya-kongo',
  'sujet-weekend',
  'decouverte',
  'documentaire',
  'emissions',
  'portrait',
  'plateau-jeunes',
  'articles',
])

const phoneRegex = /^\+?[0-9 ()./-]{7,20}$/

function optionalPhone(value: unknown) {
  if (value === undefined || value === null || value === '') return undefined
  return value
}

function optionalText(value: unknown) {
  if (value === undefined || value === null || value === '') return undefined
  return value
}

function optionalNullableText(value: unknown) {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value === 'string' && value.trim() === '') return null
  return value
}

export const bookingBodySchema = z.object({
  serviceSlug: z.string().trim().min(2).max(80),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.preprocess(optionalPhone, z.string().trim().regex(phoneRegex, 'Téléphone invalide').optional()),
  country: z.string().trim().min(2).max(80),
  profile: profileEnum,
  sector: z.preprocess(optionalPhone, z.string().trim().max(80).optional()),
  message: z.string().trim().min(20).max(2000),
  consent: z.literal(true),
})

export const bookingStatusSchema = z.object({
  status: z.enum(['new', 'in_review', 'contacted', 'closed']),
})

export const newsletterBodySchema = z.object({
  email: z.string().trim().email().max(180),
  consent: z.literal(true),
  source: z.string().trim().max(64).optional(),
})

export const newsletterBatchSchema = z.object({
  emails: z.array(z.string().trim().email().max(180)).min(1).max(2000),
  source: z.string().trim().max(64).optional(),
})

export const campaignBodySchema = z.object({
  subject: z.string().trim().min(3).max(255),
  previewText: z.preprocess(optionalText, z.string().trim().max(320).optional()),
  template: z.string().trim().min(2).max(80).default('Hebdomadaire'),
  body: z.string().trim().min(10).max(20000),
})

export const contactBodySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(20).max(2000),
  consent: z.literal(true),
})

export const newsQuerySchema = z.object({
  type: z.enum(['story', 'breaking']).optional(),
  rubric: rubricEnum.optional(),
  lang: z.enum(['fr', 'en']).optional(),
})

export const adminNewsCreateSchema = z.object({
  slug: z.preprocess(optionalText, z.string().trim().min(1).max(191).optional()),
  rubric: rubricEnum.default('articles'),
  type: z.enum(['story', 'breaking']).default('story'),
  format: z.string().trim().min(2).max(40).default('article'),
  titleFr: z.string().trim().min(2).max(255),
  titleEn: z.preprocess(optionalText, z.string().trim().max(255).optional()),
  excerptFr: z.string().trim().max(500).default(''),
  excerptEn: z.preprocess(optionalText, z.string().trim().max(500).optional()),
  bodyFr: z.string().trim().min(1).max(100000),
  bodyEn: z.preprocess(optionalText, z.string().trim().max(100000).optional()),
  authorFr: z.preprocess(optionalText, z.string().trim().min(1).max(120).default('Rédaction 9G MÉDIA')),
  authorEn: z.preprocess(optionalText, z.string().trim().max(120).optional()),
  coverTone: z.string().trim().max(40).default('teal'),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  publishedAt: z.string().nullable().optional(),
  youtubeUrl: z.preprocess(optionalNullableText, z.string().trim().max(512).nullable().optional()),
  imageUrl: z.preprocess(optionalNullableText, z.string().trim().max(2048).nullable().optional()),
})

export const adminNewsUpdateSchema = adminNewsCreateSchema.partial()

export const teamMemberBodySchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(255),
  photoUrl: z.string().trim().min(2).max(512),
  bio: z.preprocess(optionalText, z.string().trim().max(2000).optional()),
})

export const authRegisterSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  password: z.string().min(6).max(128),
})

export const authLoginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(128),
})

export const commentBodySchema = z.object({
  content: z.string().trim().min(2).max(2000),
})

export const uploadImageSchema = z.object({
  filename: z.string().trim().min(1).max(180),
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  dataBase64: z.string().min(8),
})
