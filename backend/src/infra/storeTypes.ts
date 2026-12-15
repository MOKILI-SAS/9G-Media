export type ProfileType =
  | 'diaspora'
  | 'entreprise'
  | 'institution'
  | 'createur'
  | 'partenaire'
  | 'media'

export type BookingStatus = 'new' | 'in_review' | 'contacted' | 'closed'
export type NewsType = 'story' | 'breaking'

export interface ServiceRecord {
  id: string
  slug: string
  category: string
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  descriptionFr: string
  descriptionEn: string
  audienceFr: string
  audienceEn: string
  outcomesFr: string
  outcomesEn: string
  isActive: boolean
  ctaLabelFr: string
  ctaLabelEn: string
  createdAt: string
  updatedAt: string
}

export interface NewsRecord {
  id: string
  slug: string
  rubric: string
  type: NewsType
  format: string
  titleFr: string
  titleEn: string
  excerptFr: string
  excerptEn: string
  bodyFr: string
  bodyEn: string
  authorFr: string
  authorEn: string
  coverTone: string
  isFeatured: boolean
  isPublished: boolean
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  youtubeUrl?: string | null
  imageUrl?: string | null
  views: number
  clicks: number
}

export interface BookingRecord {
  id: string
  reference: string
  serviceId: string
  fullName: string
  email: string
  phone: string | null
  country: string
  profile: ProfileType
  sector: string | null
  message: string
  status: BookingStatus
  createdAt: string
}

export interface SubscriberRecord {
  id: string
  email: string
  consentAt: string
  source: string
  isActive: boolean
  createdAt: string
}

export interface ContactRecord {
  id: string
  fullName: string
  email: string
  subject: string
  message: string
  createdAt: string
}

export interface UserRecord {
  id: string
  name: string
  email: string
  passwordHash: string
  avatar: string
  role: string
  createdAt: string
}

export type PublicUser = Omit<UserRecord, 'passwordHash'>

export interface CommentRecord {
  id: string
  articleSlug: string
  userId: string | null
  authorName: string
  authorEmail: string
  authorAvatar: string
  content: string
  createdAt: string
}

export interface TeamMemberRecord {
  id: string
  name: string
  role: string
  photoUrl: string
  bio: string | null
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface CampaignRecord {
  id: string
  subject: string
  previewText: string | null
  template: string
  body: string
  recipientsCount: number
  sentAt: string
}

export interface CreateBookingInput {
  serviceSlug: string
  fullName: string
  email: string
  phone?: string
  country: string
  profile: ProfileType
  sector?: string
  message: string
}

export interface NewsFilter {
  rubric?: string
  type?: NewsType
}

export interface DataStore {
  ping(): Promise<boolean>
  listActiveServices(): Promise<ServiceRecord[]>
  getActiveServiceBySlug(slug: string): Promise<ServiceRecord | null>

  listPublishedNews(filter?: NewsFilter): Promise<NewsRecord[]>
  listAllNews(): Promise<NewsRecord[]>
  getPublishedNewsBySlug(slug: string): Promise<NewsRecord | null>
  createNews(input: Partial<NewsRecord>): Promise<NewsRecord>
  updateNews(id: string, input: Partial<NewsRecord>): Promise<NewsRecord>
  deleteNews(id: string): Promise<void>
  deleteAllNews(): Promise<number>
  incrementNewsViewsBySlug(slug: string): Promise<number>
  incrementNewsClicksBySlug(slug: string): Promise<number>

  createBooking(input: CreateBookingInput): Promise<BookingRecord & { serviceTitleFr: string; serviceTitleEn: string }>
  getBookingByReference(reference: string): Promise<(BookingRecord & { serviceTitleFr: string; serviceTitleEn: string }) | null>
  listBookings(): Promise<(BookingRecord & { serviceTitleFr: string; serviceSlug: string })[]>
  updateBookingStatus(reference: string, status: BookingStatus): Promise<BookingRecord>
  deleteBooking(reference: string): Promise<void>

  subscribe(email: string, source: string): Promise<{ created: boolean }>
  listSubscribers(): Promise<SubscriberRecord[]>
  importSubscribersBatch(emails: string[], source: string): Promise<{ addedCount: number; duplicateCount: number }>
  deleteSubscriber(id: string): Promise<void>
  listCampaigns(): Promise<CampaignRecord[]>
  createCampaign(input: { subject: string; previewText?: string; template: string; body: string }): Promise<CampaignRecord>

  createContact(input: { fullName: string; email: string; subject: string; message: string }): Promise<ContactRecord>

  listTeamMembers(): Promise<TeamMemberRecord[]>
  createTeamMember(input: { name: string; role: string; photoUrl: string; bio?: string }): Promise<TeamMemberRecord>
  updateTeamMember(id: string, input: Partial<{ name: string; role: string; photoUrl: string; bio: string }>): Promise<TeamMemberRecord>
  deleteTeamMember(id: string): Promise<void>

  registerUser(input: { name: string; email: string; passwordHash: string; avatar: string }): Promise<PublicUser>
  findUserByEmail(email: string): Promise<UserRecord | null>
  findUserById(id: string): Promise<PublicUser | null>

  getArticleLikes(articleSlug: string, clientKey?: string): Promise<{ count: number; isLiked: boolean }>
  toggleArticleLike(articleSlug: string, clientKey: string): Promise<{ count: number; isLiked: boolean }>

  listComments(articleSlug: string): Promise<CommentRecord[]>
  createComment(input: { articleSlug: string; userId?: string; authorName: string; authorEmail: string; authorAvatar: string; content: string }): Promise<CommentRecord>
}
