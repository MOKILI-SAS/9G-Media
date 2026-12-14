/** SYNC with backend presenters */

export interface LocalizedBlock {
  title: string
  summary?: string
  description?: string
  excerpt?: string
  body?: string
  audience?: string
  outcomes?: string
  ctaLabel?: string
}

export interface ServiceDto {
  id: string
  slug: string
  category: string
  isActive: boolean
  title: string
  summary: string
  description: string
  audience: string
  outcomes: string
  ctaLabel: string
  i18n: { fr: LocalizedBlock; en: LocalizedBlock }
}

export interface NewsDto {
  id: string
  slug: string
  rubric: string
  type: 'story' | 'breaking'
  format: string
  author: string
  coverTone: string
  isFeatured: boolean
  isPublished?: boolean
  publishedAt: string | null
  title: string
  excerpt: string
  body: string
  youtubeUrl?: string
  imageUrl?: string
  views?: number
  clicks?: number
  i18n: { fr: LocalizedBlock; en: LocalizedBlock }
}

export interface BookingCreated {
  reference: string
  serviceTitle: string
  createdAt: string
}

export interface BookingPublic {
  reference: string
  status: string
  createdAt: string
  fullName: string
  email: string
  country: string
  profile: string
  sector: string | null
  serviceTitle: string
}

export type ProfileType = 'diaspora' | 'entreprise' | 'institution' | 'createur' | 'partenaire' | 'media'

export interface PublicUserDto {
  id: string
  name: string
  email: string
  avatar: string
  role: string
  createdAt: string
}

export interface CommentDto {
  id: string
  articleId: string
  authorName: string
  authorAvatar: string
  content: string
  createdAt: string
}

export interface TeamMemberDto {
  id: string
  name: string
  role: string
  photoUrl: string
  bio?: string | null
  sortOrder?: number
}

export interface SubscriberDto {
  id: string
  email: string
  subscribedAt?: string
  consentAt?: string
  source: string
  isActive?: boolean
  createdAt?: string
}

export interface CampaignDto {
  id: string
  subject: string
  previewText?: string | null
  template: string
  body: string
  recipientsCount: number
  sentAt: string
}
