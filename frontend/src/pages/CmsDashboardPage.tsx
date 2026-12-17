import React, { useState, useEffect } from 'react'
import { isAxiosError } from 'axios'
import { queryClient } from '../app/providers'
import { Link } from 'react-router-dom'
import { type CatalogNews } from '../shared/lib/staticCatalog'
import { getYouTubeThumbnailUrl, isAutoYouTubeThumbnail } from '../shared/lib/youtube'
import { BodyText } from '../shared/ui/Section'
import {
  loginAdmin,
  setAuthToken,
  adminFetchNews,
  adminCreateNews,
  adminUpdateNews,
  adminDeleteNews,
  adminDeleteAllNews,
  adminFetchBookings,
  adminUpdateBookingStatus,
  adminDeleteBooking,
  adminFetchSubscribers,
  adminImportSubscribersBatch,
  adminDeleteSubscriber,
  adminFetchCampaigns,
  adminCreateCampaign,
  adminCreateTeamMember,
  adminUpdateTeamMember,
  adminDeleteTeamMember,
  fetchTeamMembers,
  subscribeNewsletter,
  fetchNews,
  resolveMediaUrl,
} from '../shared/lib/api'
import { DEFAULT_TEAM, type TeamMember } from './EquipePage'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'
import { MediaManagerModal } from '../features/cms/MediaManagerModal'
import {
  exportSubscribersCSV,
  exportSubscribersJSON,
  parseEmailsFromText,
  type SubscriberItem,
  type NewsletterCampaign,
} from '../shared/lib/community'


/* --- HIGH-END EDITORIAL NEWSROOM ICONS --- */
function IconArticle({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path d="M6 6h10M6 10h10M6 14h6" />
    </svg>
  )
}

function IconVideo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect width="18" height="14" x="3" y="5" rx="2" />
      <polygon points="10 9 15 12 10 15 10 9" />
    </svg>
  )
}

function IconBriefcase({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect width="20" height="14" x="2" y="7" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}

function IconTeam({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function IconMail({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  )
}

function IconChart({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3v18h18" />
      <path d="m19 9-5 5-4-4-3 3" />
    </svg>
  )
}

function IconPlus({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function IconEdit({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  )
}

function IconTrash({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  )
}

function IconEye({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function IconSearch({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function IconClose({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function IconGrid({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  )
}

function IconList({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  )
}

function IconExternal({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

function IconLogout({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

function IconCheck({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function IconDownload({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

function IconUpload({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  )
}

function IconWhatsApp({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67Z" />
    </svg>
  )
}

export const RUBRIC_LABELS: Record<string, string> = {
  articles: 'Articles & Enquêtes',
  emissions: 'Émissions Générales',
  documentaire: 'Documentaire & Découverte',
  decouverte: 'Découverte & Tourisme',
  portrait: 'Portrait & Trajectoires',
  tasizomo: 'Tasizomo (Société)',
  'ntoki-ya-kongo': 'NTOKI YA KONGO (Art & Culture)',
  'plateau-jeunes': 'Plateau des Jeunes',
  'recap-semaine': 'Récapitulatif Hebdo',
  'sujet-weekend': 'Sujet du Week-end',
}

export function CmsDashboardPage() {
  // Admin Session State
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('9g_cms_auth')
      if (stored) {
        setAuthToken(stored)
        return true
      }
    }
    return false
  })
  const [adminEmail, setAdminEmail] = useState('')
  const [loggedAdminEmail, setLoggedAdminEmail] = useState<string>(() => (typeof window !== 'undefined' ? localStorage.getItem('9g_cms_email') || 'Administrateur' : 'Administrateur'))
  const isDashDomain = typeof window !== 'undefined' && (window.location.hostname === 'dash.9gmedia.com' || window.location.hostname.startsWith('dash.'))
  const publicSiteUrl = isDashDomain ? 'https://9gmedia.com/' : '/'

  useEffect(() => {
    document.title = 'CMS Studio — 9G MÉDIA'
    let robots = document.querySelector('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.appendChild(robots)
    }
    robots.setAttribute('content', 'noindex, nofollow')
    return () => {
      robots?.remove()
    }
  }, [])
  const [adminPassword, setAdminPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState('')

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    try {
      const normalizedEmail = adminEmail.trim().toLowerCase()
      const token = await loginAdmin(normalizedEmail, adminPassword.trim())
      localStorage.setItem('9g_cms_auth', token)
      localStorage.setItem('9g_cms_email', normalizedEmail)
      setLoggedAdminEmail(normalizedEmail)
      setAuthToken(token)
      setIsAdminAuth(true)
      showToast('Bienvenue sur l’Espace Rédaction 9G MÉDIA.')
    } catch {
      setLoginError('Identifiant ou mot de passe incorrect. Veuillez vérifier vos accès.')
    }
  }

  const handleAdminLogout = () => {
    localStorage.removeItem('9g_cms_auth')
    localStorage.removeItem('9g_cms_email')
    setAuthToken('')
    setIsAdminAuth(false)
    showToast('Session fermée.')
  }

  useEffect(() => {
    const onExpired = () => {
      setAuthToken('')
      setIsAdminAuth(false)
      setLoginError('Session expirée ou invalide. Veuillez vous reconnecter.')
    }
    window.addEventListener('9g_admin_unauthorized', onExpired)
    return () => window.removeEventListener('9g_admin_unauthorized', onExpired)
  }, [])

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<'articles' | 'emissions' | 'services' | 'editor' | 'media' | 'subscribers' | 'team' | 'analytics'>('articles')
  const [isSavingArticle, setIsSavingArticle] = useState(false)
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRubric, setSelectedRubric] = useState<string>('all')
  type CmsArticle = CatalogNews & { views?: number; clicks?: number }
  const [articles, setArticles] = useState<CmsArticle[]>([])

  // Bookings / Services State
  interface BookingRow {
    reference: string
    serviceSlug: string
    serviceTitle: string
    fullName: string
    email: string
    emailRaw?: string
    country: string
    profile: string
    sector?: string | null
    status: string
    createdAt: string
    phone?: string
  }
  const [bookings, setBookings] = useState<BookingRow[]>([])
  const [bookingFilter, setBookingFilter] = useState('all')

  // Media Manager Modal State
  const [isMediaManagerOpen, setIsMediaManagerOpen] = useState(false)
  const [mediaManagerTarget, setMediaManagerTarget] = useState<'cover' | 'article_body' | 'team_photo' | 'general'>('cover')

  // Editor State for Articles
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [rubric, setRubric] = useState('articles')
  const [author, setAuthor] = useState('Rédaction 9G MÉDIA')
  const [excerpt, setExcerpt] = useState('')
  const [body, setBody] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [coverTone, setCoverTone] = useState('teal')
  const [isPublished, setIsPublished] = useState(true)
  const [isFeatured, setIsFeatured] = useState(false)

  // Team State
  const [teamList, setTeamList] = useState<TeamMember[]>(DEFAULT_TEAM)
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null)
  const [memberName, setMemberName] = useState('')
  const [memberRole, setMemberRole] = useState('')
  const [memberPhotoUrl, setMemberPhotoUrl] = useState('')
  const [memberBio, setMemberBio] = useState('')

  // Subscribers & Newsletter State
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([])
  // Batch Email Import State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [importRawText, setImportRawText] = useState('')
  const [detectedEmails, setDetectedEmails] = useState<string[]>([])

  const [campaigns, setCampaigns] = useState<NewsletterCampaign[]>([])
  const [subSearch, setSubSearch] = useState('')
  const [newSubEmail, setNewSubEmail] = useState('')
  const [newSubSource] = useState('Rédaction CMS')
  const [nlSubject, setNlSubject] = useState('')
  const [nlPreview, setNlPreview] = useState('')
  const [nlTemplate, setNlTemplate] = useState('Hebdomadaire Panafricain')
  const [nlBody, setNlBody] = useState('')
  const [isSendingNl, setIsSendingNl] = useState(false)

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const reloadBookings = async () => {
    if (!isAdminAuth) return
    try {
      const data = await adminFetchBookings()
      setBookings(
        data.map((b: any) => ({
          ...b,
          serviceTitle: b.serviceTitleFr || b.serviceTitle || 'Prestation 9G',
        })),
      )
    } catch {
      setBookings([])
    }
  }

  const handleUpdateBookingStatus = async (ref: string, status: 'new' | 'in_review' | 'contacted' | 'closed') => {
    try {
      await adminUpdateBookingStatus(ref, status)
      await reloadBookings()
      showToast('Statut de la demande mis à jour.')
    } catch {
      showToast('Erreur lors de la mise à jour du statut.')
    }
  }

  const handleDeleteBooking = async (ref: string) => {
    if (!window.confirm(`Supprimer définitivement la réservation ${ref} ?`)) return
    try {
      await adminDeleteBooking(ref)
      await reloadBookings()
      showToast('Réservation supprimée.')
    } catch {
      showToast('Erreur lors de la suppression.')
    }
  }

  const reloadArticles = async () => {
    try {
      if (isAdminAuth) {
        const rows = await adminFetchNews()
        const mapped: CmsArticle[] = rows.map((n: any) => ({
          id: n.id,
          slug: n.slug,
          rubric: n.rubric,
          type: n.type,
          format: n.format || 'article',
          titleFr: n.titleFr,
          titleEn: n.titleEn || n.titleFr,
          excerptFr: n.excerptFr,
          excerptEn: n.excerptEn || n.excerptFr,
          bodyFr: n.bodyFr,
          bodyEn: n.bodyEn || n.bodyFr,
          authorFr: n.authorFr,
          authorEn: n.authorEn || n.authorFr,
          coverTone: n.coverTone || 'teal',
          isFeatured: Boolean(n.isFeatured),
          isPublished: Boolean(n.isPublished),
          publishedAt: (n.publishedAt || n.createdAt || new Date().toISOString()).slice(0, 10),
          youtubeUrl: n.youtubeUrl || undefined,
          imageUrl: n.imageUrl || undefined,
          views: Number(n.views ?? 0),
          clicks: Number(n.clicks ?? 0),
        }))
        setArticles(mapped)
        return
      }
    } catch {
      // fallback to public endpoint if unauthenticated
    }
    const newsDtos = await fetchNews()
    const mapped: CmsArticle[] = newsDtos.map((n) => ({
      id: n.id,
      slug: n.slug,
      rubric: n.rubric,
      type: n.type,
      format: n.format,
      titleFr: n.title,
      titleEn: n.i18n.en.title || n.title,
      excerptFr: n.excerpt,
      excerptEn: n.i18n.en.excerpt || n.excerpt,
      bodyFr: n.body,
      bodyEn: n.i18n.en.body || n.body,
      authorFr: n.author,
      authorEn: n.author,
      coverTone: n.coverTone,
      isFeatured: n.isFeatured,
      isPublished: true,
      publishedAt: (n.publishedAt || new Date().toISOString()).slice(0, 10),
      youtubeUrl: n.youtubeUrl,
      imageUrl: n.imageUrl,
      views: Number(n.views ?? 0),
      clicks: Number(n.clicks ?? 0),
    }))
    setArticles(mapped)
  }

  const reloadTeam = async () => {
    try {
      const rows = await fetchTeamMembers()
      if (rows.length > 0) {
        setTeamList(
          rows.map((m) => ({
            id: m.id,
            name: m.name,
            role: m.role,
            photoUrl: m.photoUrl,
            bio: m.bio || undefined,
          })),
        )
        return
      }
    } catch {
      // ignore
    }
    setTeamList(DEFAULT_TEAM)
  }

  const reloadSubscribers = async () => {
    if (!isAdminAuth) return
    try {
      const [subs, camps] = await Promise.all([adminFetchSubscribers(), adminFetchCampaigns()])
      setSubscribers(
        subs.map((s) => ({
          id: s.id,
          email: s.email,
          subscribedAt: s.createdAt || s.consentAt || new Date().toISOString(),
          source: s.source,
          status: 'active',
        })),
      )
      setCampaigns(
        camps.map((camp) => ({
          id: camp.id,
          subject: camp.subject,
          previewText: camp.previewText || '',
          template: camp.template,
          body: camp.body,
          sentAt: camp.sentAt,
          recipientsCount: camp.recipientsCount,
        })),
      )
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    if (!isAdminAuth) return
    void reloadArticles()
    void reloadTeam()
    void reloadSubscribers()
    void reloadBookings()
  }, [isAdminAuth])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!editingId) {
      const generated = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
        .slice(0, 160)
      setSlug(generated)
    }
  }

  const handleYoutubeUrlChange = (val: string) => {
    setYoutubeUrl(val)
    const thumb = getYouTubeThumbnailUrl(val)
    if (thumb && (!imageUrl.trim() || isAutoYouTubeThumbnail(imageUrl))) {
      setImageUrl(thumb)
    }
  }

  const handleOpenNewArticle = () => {
    setEditingId(null)
    setTitle('')
    setSlug('')
    setRubric('articles')
    setAuthor('Rédaction 9G MÉDIA')
    setExcerpt('')
    setBody('')
    setYoutubeUrl('')
    setImageUrl('')
    setCoverTone('teal')
    setIsPublished(true)
    setIsFeatured(false)
    setActiveTab('editor')
  }

  const handleOpenNewEmission = () => {
    setEditingId(null)
    setTitle('')
    setSlug('')
    setRubric('emissions')
    setAuthor('Équipe TV 9G MÉDIA')
    setExcerpt('')
    setBody('')
    setYoutubeUrl('')
    setImageUrl('')
    setCoverTone('teal')
    setIsPublished(true)
    setIsFeatured(false)
    setActiveTab('editor')
  }

  const handleOpenNew = handleOpenNewArticle

  const handleOpenEdit = (art: CatalogNews) => {
    setEditingId(art.id)
    setTitle(art.titleFr)
    setSlug(art.slug)
    setRubric(art.rubric)
    setAuthor(art.authorFr)
    setExcerpt(art.excerptFr)
    setBody(art.bodyFr)
    setYoutubeUrl(art.youtubeUrl || '')
    setImageUrl(art.imageUrl || '')
    setCoverTone(art.coverTone || 'teal')
    setIsPublished(art.isPublished)
    setIsFeatured(Boolean(art.isFeatured))
    setActiveTab('editor')
  }

  const openMediaManager = (target: 'cover' | 'article_body' | 'team_photo' | 'general') => {
    setMediaManagerTarget(target)
    setIsMediaManagerOpen(true)
  }

  const handleMediaSelected = (media: { url: string; title: string; caption?: string }) => {
    if (mediaManagerTarget === 'cover') {
      setImageUrl(media.url)
      showToast('Image de couverture définie !')
    } else if (mediaManagerTarget === 'article_body') {
      const tag = `\n\n![${media.caption || media.title}](${media.url})\n`
      setBody((prev) => prev + tag)
      showToast('Image insérée dans l’article !')
    } else if (mediaManagerTarget === 'team_photo') {
      setMemberPhotoUrl(media.url)
      showToast('Photo du membre mise à jour !')
    }
  }

  const insertFormatting = (syntax: string) => {
    if (syntax === 'bold') setBody((prev) => prev + ' **texte en gras** ')
    else if (syntax === 'italic') setBody((prev) => prev + ' *texte en italique* ')
    else if (syntax === 'h2') setBody((prev) => prev + '\n\n## Titre de section\n')
    else if (syntax === 'quote') setBody((prev) => prev + '\n\n> "Citation importante ou déclaration..."\n')
    else if (syntax === 'list') setBody((prev) => prev + '\n\n- Point clé 1\n- Point clé 2\n')
    else if (syntax === 'link') {
      const url = prompt('URL du lien (ex: https://...) :', 'https://')
      const text = prompt('Texte cliquable du lien :', 'Lire la suite')
      if (url && text) setBody((prev) => prev + ` [${text}](${url}) `)
    } else if (syntax === 'image') {
      openMediaManager('article_body')
    } else if (syntax === 'youtube') {
      const url = prompt('Collez le lien YouTube (Watch, Share ou Shorts) :', youtubeUrl || 'https://www.youtube.com/watch?v=...')
      if (url) {
        handleYoutubeUrlChange(url)
        showToast('Vidéo YouTube liée et couverture extraite.')
      }
    }
  }

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSavingArticle) return

    const cleanTitle = title.trim().slice(0, 255)
    const cleanBody = body.trim()
    const cleanYoutube = youtubeUrl.trim()
    const cleanImage = imageUrl.trim() || getYouTubeThumbnailUrl(cleanYoutube)
    const cleanExcerpt = (excerpt.trim() || cleanTitle).slice(0, 500)
    const cleanAuthor = (author.trim() || 'Rédaction 9G MÉDIA').slice(0, 120)

    if (cleanTitle.length < 2) {
      showToast('Le titre doit contenir au moins 2 caractères.')
      return
    }
    if (!cleanBody && !cleanYoutube) {
      showToast('Renseignez un contenu rédactionnel ou un lien YouTube.')
      return
    }

    const effectiveBody = cleanBody || cleanExcerpt || cleanTitle
    const payload = {
      slug: slug.trim().slice(0, 160) || undefined,
      rubric,
      type: 'story',
      format: cleanYoutube ? 'episode' : 'article',
      titleFr: cleanTitle,
      titleEn: cleanTitle,
      excerptFr: cleanExcerpt,
      excerptEn: cleanExcerpt,
      bodyFr: effectiveBody,
      bodyEn: effectiveBody,
      authorFr: cleanAuthor,
      authorEn: cleanAuthor,
      coverTone,
      isFeatured,
      isPublished,
      publishedAt: isPublished ? new Date().toISOString() : null,
      youtubeUrl: cleanYoutube || null,
      imageUrl: cleanImage || null,
    }
    setIsSavingArticle(true)
    try {
      if (editingId) {
        await adminUpdateNews(editingId, payload)
      } else {
        await adminCreateNews(payload)
      }
      await reloadArticles()
      await queryClient.invalidateQueries({ queryKey: ['news'] })
      await queryClient.invalidateQueries({ queryKey: ['news-item'] })
      window.dispatchEvent(new CustomEvent('9g_news_updated'))
      const isVideoRubric = ['emissions', 'tasizomo', 'plateau-jeunes', 'ntoki-ya-kongo', 'documentaire'].includes(rubric) || !!cleanYoutube
      showToast(editingId ? (isVideoRubric ? 'Émission mise à jour avec succès.' : 'Article mis à jour avec succès.') : (isVideoRubric ? 'Nouvelle émission publiée avec succès.' : 'Nouvel article publié avec succès.'))
      setActiveTab(isVideoRubric ? 'emissions' : 'articles')
    } catch (err) {
      if (isAxiosError(err)) {
        const respData = err.response?.data as { message?: string; details?: { fieldErrors?: Record<string, string[]> } } | undefined
        const fieldSummary = respData?.details?.fieldErrors
          ? Object.entries(respData.details.fieldErrors)
              .filter(([, msgs]) => msgs && msgs.length > 0)
              .map(([field, msgs]) => `${field}: ${msgs[0]}`)
              .join(' | ')
          : ''
        showToast(fieldSummary ? `${respData?.message || 'Validation'} (${fieldSummary})` : respData?.message || `Erreur serveur (${err.response?.status || 'réseau'}).`)
      } else {
        showToast('Erreur lors de la sauvegarde.')
      }
    } finally {
      setIsSavingArticle(false)
    }
  }

  const handleDeleteArticle = async (id: string) => {
    if (!window.confirm('Voulez-vous supprimer définitivement cet article ?')) return
    try {
      await adminDeleteNews(id)
      await reloadArticles()
      await queryClient.invalidateQueries({ queryKey: ['news'] })
      await queryClient.invalidateQueries({ queryKey: ['news-item'] })
      window.dispatchEvent(new CustomEvent('9g_news_updated'))
      showToast('Article supprimé.')
    } catch {
      showToast('Erreur lors de la suppression')
    }
  }

  const handleDeleteAllArticles = async () => {
    if (articles.length === 0) return
    if (
      !window.confirm(
        `Supprimer définitivement les ${articles.length} article(s) et émission(s) de la base de données ? Cette action est irréversible.`,
      )
    ) {
      return
    }
    try {
      const res = await adminDeleteAllNews()
      await reloadArticles()
      await queryClient.invalidateQueries({ queryKey: ['news'] })
      await queryClient.invalidateQueries({ queryKey: ['news-item'] })
      window.dispatchEvent(new CustomEvent('9g_news_updated'))
      showToast(`${res.deletedCount} article(s) supprimé(s). La base est maintenant vierge.`)
    } catch {
      showToast('Erreur lors de la suppression globale')
    }
  }

  // TEAM MANAGEMENT HANDLERS
  const handleOpenNewMember = () => {
    setEditingMemberId(null)
    setMemberName('')
    setMemberRole('')
    setMemberPhotoUrl('/equipe/dede-tshibangu.jpeg')
    setMemberBio('')
  }

  const handleEditMember = (m: TeamMember) => {
    setEditingMemberId(m.id)
    setMemberName(m.name)
    setMemberRole(m.role)
    setMemberPhotoUrl(m.photoUrl)
    setMemberBio(m.bio || '')
  }

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!memberName.trim() || !memberRole.trim()) {
      showToast('Le nom et le rôle sont obligatoires.')
      return
    }
    const payload = {
      name: memberName.trim(),
      role: memberRole.trim(),
      photoUrl: memberPhotoUrl.trim() || '/equipe/dede-tshibangu.jpeg',
      bio: memberBio.trim() || undefined,
    }
    try {
      if (editingMemberId) {
        await adminUpdateTeamMember(editingMemberId, payload)
        showToast('Membre mis à jour en base de données.')
      } else {
        await adminCreateTeamMember(payload)
        showToast('Nouveau membre enregistré en base de données.')
      }
      await reloadTeam()
      await queryClient.invalidateQueries({ queryKey: ['team'] })
      handleOpenNewMember()
    } catch {
      showToast('Erreur lors de la sauvegarde du membre.')
    }
  }

  const handleDeleteMember = async (id: string) => {
    if (!window.confirm('Voulez-vous supprimer ce membre de l’équipe ?')) return
    try {
      await adminDeleteTeamMember(id)
      await reloadTeam()
      await queryClient.invalidateQueries({ queryKey: ['team'] })
      showToast('Membre supprimé.')
    } catch {
      showToast('Erreur lors de la suppression.')
    }
  }

  // SUBSCRIBERS & NEWSLETTER HANDLERS
  const handleAddSubscriberSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubEmail.trim()) return
    try {
      const res = await subscribeNewsletter(newSubEmail.trim(), true, newSubSource)
      showToast(res.created ? 'Abonné ajouté en base.' : 'Cet e-mail est déjà inscrit.')
      setNewSubEmail('')
      await reloadSubscribers()
    } catch {
      showToast('Adresse e-mail invalide ou erreur serveur.')
    }
  }

  const handleDeleteSubscriberClick = async (id: string) => {
    if (!window.confirm('Supprimer cet e-mail de la base de données abonnés ?')) return
    try {
      await adminDeleteSubscriber(id)
      await reloadSubscribers()
      showToast('Abonné retiré.')
    } catch {
      showToast('Erreur lors de la suppression.')
    }
  }

  const handleSendNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nlSubject.trim() || !nlBody.trim()) {
      showToast('Veuillez renseigner un objet et un texte de newsletter.')
      return
    }

    setIsSendingNl(true)
    try {
      const camp = await adminCreateCampaign({
        subject: nlSubject.trim(),
        previewText: nlPreview.trim() || nlSubject.trim(),
        template: nlTemplate,
        body: nlBody.trim(),
      })
      setNlSubject('')
      setNlPreview('')
      setNlBody('')
      await reloadSubscribers()
      showToast(`Campagne enregistrée pour ${camp.recipientsCount} abonnés.`)
    } catch {
      showToast('Erreur lors de la création de la campagne.')
    } finally {
      setIsSendingNl(false)
    }
  }

  // Filtered lists: Strict separation between Articles (written), Emissions (videos), and Services
  const filteredArticles = articles.filter((a) => {
    const isWritten = !a.youtubeUrl || a.rubric === 'articles'
    if (!isWritten) return false
    const matchSearch =
      a.titleFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.excerptFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.authorFr.toLowerCase().includes(searchTerm.toLowerCase())
    const matchRubric = selectedRubric === 'all' || a.rubric === selectedRubric
    return matchSearch && matchRubric
  })

  const filteredEmissions = articles.filter((a) => {
    const isVideo = !!a.youtubeUrl || ['emissions', 'tasizomo', 'plateau-jeunes', 'ntoki-ya-kongo', 'documentaire'].includes(a.rubric)
    if (!isVideo) return false
    const matchSearch =
      a.titleFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.excerptFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.authorFr.toLowerCase().includes(searchTerm.toLowerCase())
    const matchRubric = selectedRubric === 'all' || a.rubric === selectedRubric
    return matchSearch && matchRubric
  })

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === 'all') return true
    return b.status === bookingFilter || b.profile === bookingFilter || b.serviceSlug === bookingFilter
  })

  const filteredSubscribers = subscribers.filter((s) =>
    s.email.toLowerCase().includes(subSearch.toLowerCase()) || s.source.toLowerCase().includes(subSearch.toLowerCase()),
  )

  const analyticsData = articles.map((art) => ({
    id: art.id,
    title: art.titleFr,
    rubric: art.rubric,
    views: Number(art.views ?? 0),
    clicks: Number(art.clicks ?? 0),
    publishedAt: art.publishedAt,
  }))

  const totalViews = analyticsData.reduce((acc, a) => acc + a.views, 0)
  const totalClicks = analyticsData.reduce((acc, a) => acc + a.clicks, 0)

  // 1. ELEGANT, CLEAN LOGIN SCREEN (ZERO CREDENTIAL LEAK)
  if (!isAdminAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 selection:bg-teal selection:text-ink">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-xl transition">
          {/* Brand Emblem */}
          <div className="flex flex-col items-center text-center pb-6 border-b border-white/5">
            <div className="h-16 w-16 rounded-2xl bg-teal/10 border border-teal/30 flex items-center justify-center mb-3 shadow-inner">
              <span className="font-display font-black text-2xl text-teal">9G</span>
            </div>
            <h1 className="font-display text-xl font-black tracking-wide text-white">Espace Rédaction & CMS</h1>
            <p className="text-xs uppercase tracking-widest text-teal mt-1 font-semibold">9G MÉDIA · Kinshasa</p>
          </div>

          {loginError && (
            <div className="mt-5 rounded-xl bg-red-950/70 border border-red-700/40 p-3 text-xs text-red-200 animate-in fade-in">
              {loginError}
            </div>
          )}

          {/* Secure Login Form */}
          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Identifiant / E-mail
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="adresse@domaine.com"
                className="input input-bordered w-full bg-slate-950/80 text-white border-white/15 focus:border-teal text-sm rounded-xl"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Mot de passe
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-teal hover:underline"
                >
                  {showPassword ? 'Masquer' : 'Afficher'}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••••••"
                className="input input-bordered w-full bg-slate-950/80 text-white border-white/15 focus:border-teal text-sm rounded-xl font-mono"
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full btn bg-teal text-ink font-bold border-none hover:bg-teal/80 transition rounded-xl shadow-lg shadow-teal/10 text-sm h-11"
            >
              Se connecter au Tableau de Bord →
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/5 text-center">
            {isDashDomain ? (
              <a href="https://9gmedia.com/" className="text-xs text-slate-400 hover:text-white transition">
                ← Retourner au site public 9G MÉDIA
              </a>
            ) : (
              <Link to="/" className="text-xs text-slate-400 hover:text-white transition">
                ← Retourner au site public 9G MÉDIA
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 2. MODERN, BEAUTIFUL CMS WORKSPACE
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-teal selection:text-ink">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[120] rounded-xl bg-teal text-ink font-bold px-4 py-3 shadow-2xl flex items-center gap-2 text-xs animate-in slide-in-from-bottom duration-200">
          <IconCheck className='w-4 h-4 text-ink' />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Media Manager Modal */}
      <MediaManagerModal
        isOpen={isMediaManagerOpen}
        onClose={() => setIsMediaManagerOpen(false)}
        onSelect={handleMediaSelected}
        currentUrl={mediaManagerTarget === 'cover' ? imageUrl : mediaManagerTarget === 'team_photo' ? memberPhotoUrl : ''}
        targetMode={mediaManagerTarget}
      />

      {/* Sleek Top App Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          
          {/* Logo & Identity */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="h-9 w-9 rounded-xl bg-teal/10 border border-teal/40 flex items-center justify-center text-teal font-display font-black text-sm group-hover:scale-105 transition">
                9G
              </div>
              <div>
                <span className="font-display font-black text-sm tracking-wide text-white block">
                  9G MÉDIA <span className="text-[10px] text-teal font-sans font-bold uppercase ml-1">CMS Studio</span>
                </span>
                <span className="text-[10px] text-slate-400 block -mt-0.5">Espace Éditorial & Rédaction</span>
              </div>
            </Link>
          </div>

          {/* Clean Navigation Tabs: Dedicated per concept */}
          <nav className="flex items-center gap-1.5 overflow-x-auto py-1">
            <button
              onClick={() => setActiveTab('articles')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'articles'
                  ? 'bg-teal text-ink shadow-md shadow-teal/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconArticle className='w-3.5 h-3.5' />
              <span>Articles</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'articles' ? 'bg-ink/20 text-ink' : 'bg-slate-800 text-slate-400'
              }`}>
                {articles.filter((a) => !a.youtubeUrl || a.rubric === 'articles').length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('emissions')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'emissions'
                  ? 'bg-teal text-ink shadow-md shadow-teal/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconVideo className="w-3.5 h-3.5" />
              <span>Émissions & Vidéos</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'emissions' ? 'bg-ink/20 text-ink' : 'bg-slate-800 text-slate-400'
              }`}>
                {articles.filter((a) => !!a.youtubeUrl || ['emissions', 'tasizomo', 'plateau-jeunes', 'ntoki-ya-kongo', 'documentaire'].includes(a.rubric)).length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('services')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'services'
                  ? 'bg-teal text-ink shadow-md shadow-teal/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconBriefcase className="w-3.5 h-3.5" />
              <span>Services & Devis</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'services' ? 'bg-ink/20 text-ink' : 'bg-slate-800 text-slate-400'
              }`}>
                {bookings.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('team')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'team'
                  ? 'bg-teal text-ink shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconTeam className="w-3.5 h-3.5" />
              <span>Équipe</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'team' ? 'bg-ink/20 text-ink' : 'bg-slate-800 text-slate-400'
              }`}>
                {teamList.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('subscribers')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'subscribers'
                  ? 'bg-teal text-ink shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconMail className="w-3.5 h-3.5" />
              <span>Newsletter</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'subscribers' ? 'bg-ink/20 text-ink' : 'bg-slate-800 text-slate-400'
              }`}>
                {subscribers.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'bg-teal text-ink shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconChart className="w-3.5 h-3.5" />
              <span>Statistiques</span>
            </button>
          </nav>

          {/* Quick Creation CTA Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenNewArticle}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'editor' && rubric === 'articles'
                  ? 'bg-teal text-ink shadow-md'
                  : 'bg-teal/15 text-teal hover:bg-teal hover:text-ink'
              }`}
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Nouvel Article</span>
            </button>

            <button
              onClick={handleOpenNewEmission}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'editor' && rubric !== 'articles'
                  ? 'bg-red-500 text-white shadow-md'
                  : 'bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white'
              }`}
            >
              <IconVideo className="w-3.5 h-3.5" />
              <span>Nouvelle Émission</span>
            </button>
          </div>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-3">
            <a
              href={publicSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-slate-400 hover:text-teal transition flex items-center gap-1"
            >
              <IconExternal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Voir le site public</span>
            </a>

            <div className="h-4 w-px bg-slate-800 hidden sm:block" />

            <div className="flex items-center gap-2 bg-slate-900/80 px-2.5 py-1.5 rounded-xl border border-slate-800">
              <div className="h-6 w-6 rounded-lg bg-teal text-ink flex items-center justify-center font-bold text-[11px]">
                AD
              </div>
              <div className="hidden md:block text-left">
                <span className="block text-[11px] font-bold text-white leading-none">Rédaction 9G</span>
                <span className="block text-[9px] text-teal font-mono">{loggedAdminEmail}</span>
              </div>
            </div>

            <button
              onClick={handleAdminLogout}
              className="text-xs text-slate-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-900 transition"
              title="Déconnexion"
            >
              <IconLogout className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8">
        
        {/* ========================================================================= */}
        {/* TAB: ARTICLES & CONTENT LIST                                              */}
        {/* ========================================================================= */}
        {activeTab === 'articles' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Top Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
              
              {/* Search & Filter */}
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="relative min-w-[240px] flex-1 max-w-md">
                  <span className="absolute left-3 top-2.5 text-slate-500"><IconSearch className="w-3.5 h-3.5" /></span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Rechercher par titre, extrait ou auteur..."
                    className="input input-sm input-bordered w-full pl-8 bg-slate-950 text-white border-slate-700 text-xs rounded-xl"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-2 text-slate-400 hover:text-white"
                    >
                      <IconClose className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={selectedRubric}
                  onChange={(e) => setSelectedRubric(e.target.value)}
                  className="select select-sm select-bordered bg-slate-950 text-white border-slate-700 text-xs rounded-xl"
                >
                  <option value="all">Toutes les rubriques ({articles.length})</option>
                  {Object.entries(RUBRIC_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              {/* View Toggle & New Article CTA */}
              <div className="flex flex-wrap items-center gap-2 justify-end">
                <div className="flex bg-slate-950 p-0.5 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      viewMode === 'cards' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><IconGrid className="w-3.5 h-3.5" /> Cartes</span>
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      viewMode === 'table' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><IconList className="w-3.5 h-3.5" /> Tableau</span>
                  </button>
                </div>

                {articles.length > 0 && (
                  <button
                    onClick={handleDeleteAllArticles}
                    className="btn btn-sm bg-red-950/60 text-red-300 border border-red-800/60 hover:bg-red-900/80 hover:text-white font-semibold rounded-xl px-3"
                    title="Effacer tous les articles de la base de données"
                  >
                    <span className="flex items-center gap-1.5"><IconTrash className="w-3.5 h-3.5" /> Tout effacer</span>
                  </button>
                )}

                <button
                  onClick={handleOpenNew}
                  className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 rounded-xl shadow-lg shadow-teal/10 px-4"
                >
                  <span className="flex items-center gap-1.5"><IconPlus className="w-3.5 h-3.5" /> Nouveau Sujet</span>
                </button>
              </div>

            </div>

            {/* Content Display */}
            {filteredArticles.length === 0 ? (
              <div className="py-20 text-center bg-slate-900/30 rounded-2xl border border-slate-800/50">
                <div className="flex justify-center mb-3 text-slate-600"><IconArticle className="w-12 h-12" /></div>
                <h3 className="text-base font-bold text-white">Aucun article ne correspond à votre recherche</h3>
                <p className="text-xs text-slate-400 mt-1">Modifiez vos critères ou rédigez une nouvelle publication.</p>
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedRubric('all')
                  }}
                  className="mt-4 btn btn-xs btn-outline text-teal border-teal/40 rounded-lg"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : viewMode === 'cards' ? (
              /* CARD VIEW */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredArticles.map((art) => (
                  <div
                    key={art.id}
                    className="group rounded-2xl border border-slate-800/80 bg-slate-900/70 hover:border-slate-700 transition overflow-hidden flex flex-col justify-between shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  >
                    {/* Media Thumbnail */}
                    <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
                      {art.imageUrl || getYouTubeThumbnailUrl(art.youtubeUrl) ? (
                        <img
                          src={resolveMediaUrl(art.imageUrl) || getYouTubeThumbnailUrl(art.youtubeUrl)}
                          alt={art.titleFr}
                          onError={(e) => {
                            const yt = getYouTubeThumbnailUrl(art.youtubeUrl)
                            if (yt && e.currentTarget.src !== yt) {
                              e.currentTarget.src = yt
                            }
                          }}
                          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-slate-950 text-slate-600 font-display text-2xl font-black">
                          9G MÉDIA
                        </div>
                      )}

                      {/* Video Badge */}
                      {art.youtubeUrl && (
                        <div className="absolute top-2.5 left-2.5 rounded-full bg-red-600/90 text-white px-2 py-0.5 text-[10px] font-bold flex items-center gap-1 shadow-md">
                          <span>▶ Vidéo</span>
                        </div>
                      )}

                      {/* Rubric Tag */}
                      <div className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/75 backdrop-blur-sm text-teal text-[10px] font-bold px-2 py-0.5 border border-teal/30">
                        {RUBRIC_LABELS[art.rubric] || art.rubric}
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm line-clamp-2 leading-snug group-hover:text-teal transition">
                          {art.titleFr}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                          {art.excerptFr || 'Aucun résumé renseigné.'}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="truncate">{art.authorFr}</span>
                        <span className="font-mono text-slate-500 shrink-0">{art.publishedAt}</span>
                      </div>
                    </div>

                    {/* Card Actions Footer */}
                    <div className="px-4 py-3 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <Link
                        to={`/lire/${art.slug}`}
                        target="_blank"
                        className="text-xs text-slate-400 hover:text-white transition flex items-center gap-1"
                      >
                        <IconEye className="w-3.5 h-3.5" />
                        <span>Voir</span>
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(art)}
                          className="btn btn-xs bg-slate-800 hover:bg-teal hover:text-ink text-slate-200 border-none rounded-lg font-bold"
                        >
                          <span className="flex items-center gap-1"><IconEdit className="w-3 h-3" /> Éditer</span>
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(art.id)}
                          className="btn btn-xs bg-slate-800 hover:bg-red-950 hover:text-red-300 text-slate-400 border-none rounded-lg"
                          title="Supprimer"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              /* TABLE VIEW */
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                  <table className="table w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Article</th>
                        <th className="py-3 px-4">Rubrique</th>
                        <th className="py-3 px-4">Auteur</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredArticles.map((art) => (
                        <tr key={art.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {art.imageUrl ? (
                                <img
                                  src={resolveMediaUrl(art.imageUrl)}
                                  alt=""
                                  className="h-10 w-16 object-cover rounded-lg border border-slate-800 shrink-0"
                                />
                              ) : (
                                <div className="h-10 w-16 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center text-[10px] text-slate-500 font-bold shrink-0">
                                  9G
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-bold text-white truncate max-w-sm">{art.titleFr}</p>
                                {art.youtubeUrl && (
                                  <span className="text-[10px] text-red-400 font-semibold flex items-center gap-1 mt-0.5">
                                    ▶ Format Vidéo YouTube
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-300">
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium">
                              {RUBRIC_LABELS[art.rubric] || art.rubric}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400 truncate max-w-[120px]">{art.authorFr}</td>
                          <td className="py-3 px-4 text-slate-500 font-mono">{art.publishedAt}</td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Link
                                to={`/lire/${art.slug}`}
                                target="_blank"
                                className="btn btn-xs btn-ghost text-slate-400 hover:text-white"
                                title="Voir"
                              >
                                <IconEye className="w-3.5 h-3.5" />
                              </Link>
                              <button
                                onClick={() => handleOpenEdit(art)}
                                className="btn btn-xs bg-slate-800 hover:bg-teal hover:text-ink text-white border-none rounded-lg"
                              >
                                <span className='flex items-center gap-1'><IconEdit className='w-3 h-3' /> Éditer</span>
                              </button>
                              <button
                                onClick={() => handleDeleteArticle(art.id)}
                                className="btn btn-xs bg-slate-800 hover:bg-red-950 hover:text-red-300 text-slate-400 border-none rounded-lg"
                                title="Supprimer"
                              >
                                <IconTrash className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: EMISSIONS & YOUTUBE VIDEOS                                           */}
        {/* ========================================================================= */}
        {activeTab === 'emissions' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Header Description */}
            <div className="bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-900/60 p-5 rounded-2xl border border-red-900/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold block mb-1">
                  Chaîne Multimédia & Studio Audiovisuel
                </span>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <span className="flex items-center gap-2"><IconVideo className="w-5 h-5 text-teal" /> Émissions & Vidéos YouTube</span>
                  <span className="text-xs rounded-full bg-red-600 text-white font-bold px-2 py-0.5">
                    {filteredEmissions.length} en ligne
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Espace réservé à la gestion des émissions vidéo (TASIZOMO, Plateau des Jeunes, NTOKI YA KONGO, Documentaires, etc.).
                  Chaque publication intègre son lien YouTube direct, son lecteur fluide et sa fiche descriptive.
                </p>
              </div>

              <button
                onClick={handleOpenNewEmission}
                className="btn btn-sm bg-red-600 hover:bg-red-500 text-white font-bold border-none rounded-xl shadow-lg shadow-red-600/20 px-4 self-start md:self-auto shrink-0"
              >
                <span className="flex items-center gap-1.5"><IconVideo className="w-4 h-4" /> Ajouter une Vidéo / Émission</span>
              </button>
            </div>

            {/* Video Content Grid */}
            {filteredEmissions.length === 0 ? (
              <div className="py-20 text-center bg-slate-900/30 rounded-2xl border border-slate-800/50">
                <div className="flex justify-center mb-3 text-slate-600"><IconVideo className="w-12 h-12" /></div>
                <h3 className="text-base font-bold text-white">Aucune émission ou vidéo trouvée</h3>
                <p className="text-xs text-slate-400 mt-1">Ajoutez votre première émission YouTube pour l'afficher sur le site.</p>
                <button
                  onClick={handleOpenNewEmission}
                  className="mt-4 btn btn-xs bg-red-600 hover:bg-red-500 text-white border-none rounded-lg"
                >
                  <span className="flex items-center gap-1.5"><IconVideo className="w-3.5 h-3.5" /> Créer une émission</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredEmissions.map((art) => (
                  <div
                    key={art.id}
                    className="group rounded-2xl border border-slate-800/80 bg-slate-900/70 hover:border-red-900/40 transition overflow-hidden flex flex-col justify-between shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  >
                    {/* Media Thumbnail */}
                    <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
                      {art.imageUrl || getYouTubeThumbnailUrl(art.youtubeUrl) ? (
                        <img
                          src={resolveMediaUrl(art.imageUrl) || getYouTubeThumbnailUrl(art.youtubeUrl)}
                          alt={art.titleFr}
                          onError={(e) => {
                            const yt = getYouTubeThumbnailUrl(art.youtubeUrl)
                            if (yt && e.currentTarget.src !== yt) {
                              e.currentTarget.src = yt
                            }
                          }}
                          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-slate-950 text-red-500 font-display text-2xl font-black">
                          ▶ 9G TV
                        </div>
                      )}

                      {/* Video Badge */}
                      <div className="absolute top-2.5 left-2.5 rounded-full bg-red-600 text-white px-2.5 py-0.5 text-[10px] font-bold flex items-center gap-1 shadow-md">
                        <span>▶ YouTube</span>
                      </div>

                      {/* Rubric Tag */}
                      <div className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/80 backdrop-blur-sm text-teal text-[10px] font-bold px-2 py-0.5 border border-teal/30">
                        {RUBRIC_LABELS[art.rubric] || art.rubric}
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm line-clamp-2 leading-snug group-hover:text-red-400 transition">
                          {art.titleFr}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                          {art.excerptFr || 'Aucun résumé renseigné.'}
                        </p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="truncate text-teal font-semibold">{art.authorFr}</span>
                        <span className="font-mono text-slate-500 shrink-0">{art.publishedAt}</span>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="px-4 py-3 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/lire/${art.slug}`}
                          target="_blank"
                          className="text-xs text-slate-400 hover:text-white transition flex items-center gap-1"
                        >
                          <IconEye className='w-3.5 h-3.5' />
                          <span>Voir</span>
                        </Link>
                        {art.youtubeUrl && (
                          <a
                            href={art.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-red-400 hover:text-red-300 transition flex items-center gap-1"
                          >
                            <span>▶ YouTube</span>
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(art)}
                          className="btn btn-xs bg-slate-800 hover:bg-teal hover:text-ink text-slate-200 border-none rounded-lg font-bold"
                        >
                          <span className='flex items-center gap-1'><IconEdit className='w-3 h-3' /> Éditer</span>
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(art.id)}
                          className="btn btn-xs bg-slate-800 hover:bg-red-950 hover:text-red-300 text-slate-400 border-none rounded-lg"
                        >
                          <IconTrash className='w-3.5 h-3.5' />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: SERVICES & RESERVATIONS                                              */}
        {/* ========================================================================= */}
        {activeTab === 'services' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Header Summary */}
            <div className="bg-gradient-to-r from-teal/10 via-slate-900 to-slate-900/60 p-5 rounded-2xl border border-teal/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-teal font-bold block mb-1">
                  Prestations Commerciales & Régie 9G
                </span>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <span className="flex items-center gap-2"><IconBriefcase className="w-5 h-5 text-teal" /> Demandes de Devis & Réservations</span>
                  <span className="text-xs rounded-full bg-teal text-ink font-bold px-2 py-0.5">
                    {filteredBookings.length} demandes
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Suivi des réservations envoyées en ligne : Couverture médiatique, Location de Plateau TV, Régie de diffusion et Formations.
                  Vous pouvez directement relancer les clients par WhatsApp ou par e-mail en un clic.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://wa.me/243814231661"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm bg-[#25D366] hover:bg-[#20ba59] text-white font-bold border-none rounded-xl shadow-lg shadow-[#25D366]/20 px-4 flex items-center gap-1.5"
                >
                  <span className="flex items-center gap-1.5"><IconWhatsApp className="w-4 h-4" /> WhatsApp (+243 814 231 661)</span>
                </a>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">Total Demandes</span>
                <span className="font-display font-black text-2xl text-white mt-1 block">{bookings.length}</span>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">En Attente</span>
                <span className="font-display font-black text-2xl text-amber-400 mt-1 block">
                  {bookings.filter((b) => b.status === 'new' || b.status === 'in_review').length}
                </span>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">Traitées</span>
                <span className="font-display font-black text-2xl text-teal mt-1 block">
                  {bookings.filter((b) => b.status === 'contacted' || b.status === 'closed').length}
                </span>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">Délai Réponse Moyen</span>
                <span className="font-display font-black text-2xl text-white mt-1 block">&lt; 2h</span>
              </div>
            </div>

            {/* Table of Bookings */}
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 overflow-hidden shadow-lg">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">Liste des Réservations Reçues</h4>
                <div className="flex items-center gap-2">
                  <select
                    value={bookingFilter}
                    onChange={(e) => setBookingFilter(e.target.value)}
                    className="select select-xs select-bordered bg-slate-950 text-white border-slate-700 rounded-lg text-xs"
                  >
                    <option value="all">Tous les statuts & profils</option>
                    <option value="new">Nouvelles</option>
                    <option value="in_review">En cours</option>
                    <option value="contacted">Contactées</option>
                    <option value="closed">Clôturées</option>
                    <option value="entreprise">Entreprises</option>
                    <option value="diaspora">Diaspora</option>
                  </select>
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-xs">
                  Aucune demande ne correspond au filtre sélectionné.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Réf.</th>
                        <th className="py-3 px-4">Client</th>
                        <th className="py-3 px-4">Prestation</th>
                        <th className="py-3 px-4">Profil / Pays</th>
                        <th className="py-3 px-4">Statut</th>
                        <th className="py-3 px-4 text-right">Actions Directes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredBookings.map((b) => {
                        const clientPhone = b.phone || '+243 814 231 661'
                        const cleanPhone = clientPhone.replace(/[^0-9]/g, '')
                        const waLink = `https://wa.me/${cleanPhone || '243814231661'}?text=Bonjour%20${encodeURIComponent(
                          b.fullName,
                        )},%209G%20MÉDIA%20fait%20suite%20à%20votre%20réservation%20(${encodeURIComponent(b.reference)})%20pour%20${encodeURIComponent(
                          b.serviceTitle,
                        )}.`

                        return (
                          <tr key={b.reference} className="hover:bg-slate-800/40 transition">
                            <td className="py-3 px-4 font-mono font-bold text-teal">{b.reference}</td>
                            <td className="py-3 px-4">
                              <p className="font-bold text-white">{b.fullName}</p>
                              <p className="text-[11px] text-slate-400 font-mono">{b.emailRaw || b.email}</p>
                              {b.phone && <p className="text-[10px] text-slate-500 font-mono">{b.phone}</p>}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-200">{b.serviceTitle}</p>
                              <p className="text-[10px] text-slate-500">
                                Reçu le {new Date(b.createdAt).toLocaleDateString('fr-FR')}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-300 inline-block mb-0.5">
                                {b.profile}
                              </span>
                              <p className="text-[11px] text-slate-400">{b.country}</p>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={b.status}
                                onChange={(e) =>
                                  void handleUpdateBookingStatus(
                                    b.reference,
                                    e.target.value as 'new' | 'in_review' | 'contacted' | 'closed',
                                  )
                                }
                                className="select select-xs bg-slate-950 border-slate-700 text-slate-200 text-[11px] rounded-lg"
                              >
                                <option value="new">Nouveau</option>
                                <option value="in_review">En analyse</option>
                                <option value="contacted">Contacté</option>
                                <option value="closed">Clôturé</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <a
                                  href={waLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-xs bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366] hover:text-white border-none rounded-lg font-bold"
                                  title="Ouvrir WhatsApp"
                                >
                                  <span className="flex items-center gap-1"><IconWhatsApp className="w-3.5 h-3.5" /> WhatsApp</span>
                                </a>
                                <a
                                  href={`mailto:${b.emailRaw || b.email}?subject=Réservation%209G%20MÉDIA%20${b.reference}`}
                                  className="btn btn-xs bg-slate-800 text-slate-300 hover:text-white border-none rounded-lg"
                                  title="Envoyer un e-mail"
                                >
                                  <IconMail className='w-3.5 h-3.5' />
                                </a>
                                <button
                                  onClick={() => handleDeleteBooking(b.reference)}
                                  className="btn btn-xs bg-slate-800 hover:bg-red-950 hover:text-red-300 text-slate-400 border-none rounded-lg"
                                  title="Supprimer la réservation"
                                >
                                  <IconTrash className='w-3.5 h-3.5' />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: NO-CODE EDITOR (BEAUTIFUL 2-COLUMN SPLIT UX)                         */}
        {/* ========================================================================= */}
        {activeTab === 'editor' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Header bar with Back button & Save button */}
            <div className="flex items-center justify-between bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab(youtubeUrl || rubric !== 'articles' ? 'emissions' : 'articles')}
                  className="text-xs text-slate-400 hover:text-white font-bold flex items-center gap-1"
                >
                  ← Retour à la liste
                </button>
                <div className="h-4 w-px bg-slate-800" />
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>
                    {youtubeUrl || rubric !== 'articles'
                      ? editingId
                        ? 'Modifier l’Émission'
                        : 'Nouvelle Émission Vidéo'
                      : editingId
                        ? 'Modifier l’Article'
                        : 'Nouvel Article Rédactionnel'}
                  </span>
                  {editingId && <span className="text-[10px] font-mono text-teal">ID: {editingId}</span>}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab(youtubeUrl || rubric !== 'articles' ? 'emissions' : 'articles')}
                  className="btn btn-sm btn-ghost text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={isSavingArticle}
                  onClick={handleSaveArticle}
                  className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 shadow-lg px-6 rounded-xl disabled:opacity-60"
                >
                  <span className="flex items-center gap-2"><IconCheck className="w-4 h-4" /> {isSavingArticle ? 'Enregistrement...' : editingId ? 'Enregistrer les modifications' : 'Publier l’article'}</span>
                </button>
              </div>
            </div>

            {/* Split Screen Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Editor Controls */}
              <form onSubmit={handleSaveArticle} className="lg:col-span-7 space-y-5">
                
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Titre Principal de l’Article *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Ex: Le fleuve Congo, moteur de la nouvelle économie panafricaine..."
                    className="input input-bordered w-full bg-slate-900 text-white border-slate-700 text-base font-bold rounded-xl"
                  />
                </div>

                {/* Slug & Rubric Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Rubrique 9G MÉDIA *
                    </label>
                    <select
                      value={rubric}
                      onChange={(e) => setRubric(e.target.value)}
                      className="select select-bordered w-full bg-slate-900 text-white border-slate-700 text-xs rounded-xl"
                    >
                      {Object.entries(RUBRIC_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Auteur / Signature
                    </label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Ex: Rédaction 9G MÉDIA ou Dédé Tshibangu"
                      className="input input-bordered w-full bg-slate-900 text-white border-slate-700 text-xs rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200 font-semibold">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="checkbox checkbox-xs checkbox-accent"
                    />
                    <span>Mettre à la une (Hero d'accueil)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-slate-300">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="checkbox checkbox-xs checkbox-accent"
                    />
                    <span>Publié sur le site public</span>
                  </label>
                </div>

                {/* COVER IMAGE: CLICKABLE TO OPEN MEDIA MANAGER */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-300 uppercase">
                      Image de Couverture Principale
                    </label>
                    <div className="flex items-center gap-3">
                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="text-xs text-red-400 hover:underline font-semibold"
                        >
                          Retirer
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openMediaManager('cover')}
                        className="text-xs text-teal hover:underline font-bold flex items-center gap-1"
                      >
                        <span className="flex items-center gap-1"><IconUpload className="w-3.5 h-3.5" /> Ouvrir le gestionnaire</span>
                      </button>
                    </div>
                  </div>

                  {imageUrl ? (
                    <div
                      onClick={() => openMediaManager('cover')}
                      className="group relative cursor-pointer rounded-xl border border-teal/40 bg-slate-950 p-3 flex items-center gap-4 hover:border-teal transition hover:shadow-lg hover:shadow-teal/10"
                    >
                      <img
                        src={resolveMediaUrl(imageUrl)}
                        alt="Couverture"
                        className="h-20 w-32 object-cover rounded-lg border border-white/10 shrink-0 bg-slate-900 group-hover:scale-105 transition duration-300"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="rounded bg-teal/20 text-teal px-2 py-0.5 text-[10px] font-bold uppercase inline-block mb-1">
                          {isAutoYouTubeThumbnail(imageUrl) ? 'Miniature YouTube extraite' : 'Photo active'}
                        </span>
                        <p className="text-xs text-slate-300 truncate font-mono">
                          {imageUrl.startsWith('data:') ? 'Image locale importée' : imageUrl}
                        </p>
                        <p className="text-xs text-teal font-semibold mt-1.5 group-hover:underline">
                          Cliquer pour changer l'image via le gestionnaire →
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => openMediaManager('cover')}
                      className="border-2 border-dashed border-teal/40 hover:border-teal bg-teal/5 hover:bg-teal/10 rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 group"
                    >
                      <div className="text-teal group-hover:scale-110 transition"><IconUpload className="w-8 h-8" /></div>
                      <p className="text-xs font-bold text-teal">
                        Cliquer pour importer ou choisir une image
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Glissez-déposez un fichier local (JPEG, PNG, WEBP) ou renseignez une URL
                      </p>
                    </div>
                  )}
                </div>

                {/* YOUTUBE VIDEO LINK (OPTIONAL) */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                      <span>Vidéo YouTube Associée</span>
                      <span className="text-[10px] font-normal text-slate-400">(Émissions, Documentaires, etc.)</span>
                    </label>
                    {getYouTubeThumbnailUrl(youtubeUrl) && (
                      <span className="text-[10px] rounded bg-red-900/40 text-red-300 px-2 py-0.5 font-bold">
                        Lien YouTube valide
                      </span>
                    )}
                  </div>
                  <input
                    type="url"
                    value={youtubeUrl}
                    onChange={(e) => handleYoutubeUrlChange(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... ou https://youtu.be/..."
                    className="input input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs font-mono rounded-xl"
                  />
                  {getYouTubeThumbnailUrl(youtubeUrl) ? (
                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                      <img
                        src={getYouTubeThumbnailUrl(youtubeUrl)}
                        alt="Miniature YouTube"
                        className="h-14 w-24 rounded-lg object-cover shrink-0 border border-white/10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-white">Miniature YouTube détectée</p>
                        <p className="text-[10px] text-slate-400">
                          Utilisée automatiquement comme cover si aucune photo personnalisée n'est choisie.
                        </p>
                      </div>
                      {imageUrl !== getYouTubeThumbnailUrl(youtubeUrl) && (
                        <button
                          type="button"
                          onClick={() => {
                            const thumb = getYouTubeThumbnailUrl(youtubeUrl)
                            if (thumb) {
                              setImageUrl(thumb)
                              showToast('Miniature YouTube appliquée comme couverture.')
                            }
                          }}
                          className="btn btn-xs bg-teal/20 text-teal border-teal/40 hover:bg-teal hover:text-ink shrink-0"
                        >
                          Utiliser en cover
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-1">
                      Collez un lien YouTube (watch, youtu.be, Shorts) : la vidéo et sa miniature de couverture s'affichent automatiquement.
                    </p>
                  )}
                </div>

                {/* Excerpt */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-300 uppercase">
                      Résumé Court / Accroche
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">{excerpt.length}/500</span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Une ou deux phrases pour donner envie de lire..."
                    className="textarea textarea-bordered w-full bg-slate-900 text-white border-slate-700 text-xs rounded-xl"
                  />
                </div>

                {/* Rich Content & Toolbar */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-300 uppercase">
                      Corps Rédactionnel de l’Article *
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {body.trim().split(/\s+/).filter(Boolean).length} mots
                    </span>
                  </div>

                  {/* Formatting Bar */}
                  <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-2 rounded-t-xl border border-slate-700 border-b-0">
                    <button
                      type="button"
                      onClick={() => insertFormatting('bold')}
                      className="btn btn-xs bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800"
                      title="Gras"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('italic')}
                      className="btn btn-xs bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800 italic"
                      title="Italique"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('h2')}
                      className="btn btn-xs bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800"
                    >
                      H2
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('quote')}
                      className="btn btn-xs bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800"
                    >
                      " Citation
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('list')}
                      className="btn btn-xs bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800"
                    >
                      • Liste
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('link')}
                      className="btn btn-xs bg-slate-900 text-blue-300 border-slate-700 hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-1"><IconExternal className="w-3 h-3" /> Lien</span>
                    </button>

                    <div className="h-4 w-px bg-slate-800 mx-1" />

                    {/* Open Media Manager Button */}
                    <button
                      type="button"
                      onClick={() => openMediaManager('article_body')}
                      className="btn btn-xs bg-teal/20 text-teal border-teal/40 hover:bg-teal hover:text-ink font-bold"
                    >
                      <span className="flex items-center gap-1"><IconUpload className="w-3 h-3" /> Insérer image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('youtube')}
                      className="btn btn-xs bg-slate-900 text-red-400 border-slate-700 hover:bg-slate-800"
                    >
                      Vidéo YouTube
                    </button>
                  </div>

                  <textarea
                    rows={12}
                    required
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Rédigez ici votre article ou reportage...&#10;&#10;Vous pouvez utiliser les boutons ci-dessus pour insérer des sous-titres, des citations, des photos ou formater votre texte."
                    className="textarea textarea-bordered w-full bg-slate-900 text-white border-slate-700 text-sm leading-relaxed rounded-b-xl rounded-t-none font-sans"
                  />
                </div>

              </form>

              {/* Right Column: Live Reader Preview */}
              <div className="lg:col-span-5 space-y-4">
                <div className="sticky top-20 bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <IconEye className='w-3.5 h-3.5' />
                      <span>Aperçu Public en Direct</span>
                    </span>
                    <span className="text-[10px] rounded bg-teal/20 text-teal px-2 py-0.5 font-bold">
                      9G MÉDIA Reader
                    </span>
                  </div>

                  {/* Preview Container */}
                  <div className="space-y-4">
                    {/* Media Display in preview */}
                    {youtubeUrl ? (
                      <div className="rounded-xl overflow-hidden border border-white/10 shadow-lg">
                        <YouTubePlayer url={youtubeUrl} title={title || 'Aperçu Vidéo'} />
                      </div>
                    ) : imageUrl ? (
                      <div className="rounded-xl overflow-hidden aspect-video border border-white/10 shadow-lg">
                        <img src={resolveMediaUrl(imageUrl)} alt="" className="h-full w-full object-cover" />
                      </div>
                    ) : null}

                    <div>
                      <span className="inline-block rounded-lg bg-teal/10 text-teal border border-teal/20 px-2 py-0.5 text-[10px] font-bold uppercase mb-2">
                        {RUBRIC_LABELS[rubric] || rubric}
                      </span>
                      <h3 className="text-lg font-display font-black text-white leading-snug">
                        {title || 'Titre de votre article...'}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono mt-1">
                        Par {author} · {new Date().toLocaleDateString('fr-FR')}
                      </p>
                    </div>

                    {excerpt && (
                      <div className="p-3 rounded-xl bg-slate-950/80 border-l-2 border-teal text-xs text-slate-300 italic">
                        {excerpt}
                      </div>
                    )}

                    <div className="max-h-60 overflow-y-auto pr-1">
                      {body ? (
                        <BodyText text={body} className="text-xs text-slate-300 leading-relaxed space-y-2 [&_h2]:text-white [&_h2]:text-sm [&_h3]:text-white [&_strong]:text-white" />
                      ) : (
                        <p className="text-xs text-slate-500">Le contenu de votre publication apparaîtra ici en temps réel au fil de votre rédaction...</p>
                      )}
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: TEAM MANAGEMENT                                                      */}
        {/* ========================================================================= */}
        {activeTab === 'team' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Team Member Grid */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">Équipe Éditoriale & Technique ({teamList.length})</h3>
                    <p className="text-xs text-slate-400">Journalistes, reporters, présentateurs et direction.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenNewMember}
                    className="btn btn-xs bg-teal text-ink font-bold border-none hover:bg-teal/80 rounded-lg"
                  >
                    <span className="flex items-center gap-1.5"><IconPlus className="w-3 h-3" /> Ajouter un membre</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {teamList.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 flex items-center justify-between gap-3 shadow-md hover:border-slate-700 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={resolveMediaUrl(m.photoUrl)}
                          alt={m.name}
                          className="h-12 w-12 rounded-xl object-cover border border-white/10 shrink-0 bg-slate-950"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-white text-xs truncate">{m.name}</p>
                          <p className="text-[11px] text-teal truncate">{m.role}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleEditMember(m)}
                          className="btn btn-xs btn-ghost text-slate-300 hover:text-white"
                          title="Modifier"
                        >
                          <IconEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteMember(m.id)}
                          className="btn btn-xs btn-ghost text-slate-500 hover:text-red-400"
                          title="Supprimer"
                        >
                          <IconTrash className='w-3.5 h-3.5' />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Member Add/Edit Form */}
              <form
                onSubmit={handleSaveMember}
                className="lg:col-span-5 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4 h-fit"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h4 className="font-bold text-white text-sm">
                    {editingMemberId ? 'Modifier le Membre' : 'Nouveau Membre'}
                  </h4>
                  {editingMemberId && (
                    <button
                      type="button"
                      onClick={handleOpenNewMember}
                      className="text-[11px] text-slate-400 hover:text-white"
                    >
                      Annuler
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Nom Complet *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Ex: Dédé Tshibangu"
                    className="input input-sm input-bordered w-full bg-slate-950 text-white border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Fonction / Rôle *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                    placeholder="Ex: Rédacteur en chef & Présentateur"
                    className="input input-sm input-bordered w-full bg-slate-950 text-white border-slate-700 rounded-xl"
                  />
                </div>

                {/* Team Member Photo with Media Manager */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-300 uppercase">
                      Photo du Membre
                    </label>
                    <button
                      type="button"
                      onClick={() => openMediaManager('team_photo')}
                      className="text-[11px] text-teal hover:underline font-bold"
                    >
                      Changer la photo
                    </button>
                  </div>

                  <div
                    onClick={() => openMediaManager('team_photo')}
                    className="cursor-pointer rounded-xl border border-slate-700 hover:border-teal bg-slate-950 p-2.5 flex items-center gap-3 transition"
                  >
                    <img
                      src={resolveMediaUrl(memberPhotoUrl) || '/equipe/dede-tshibangu.jpeg'}
                      alt=""
                      className="h-10 w-10 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-slate-300 truncate font-mono">
                        {memberPhotoUrl || '/equipe/dede-tshibangu.jpeg'}
                      </p>
                      <p className="text-[10px] text-teal font-medium">Cliquer pour changer la photo</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Biographie (Optionnelle)
                  </label>
                  <textarea
                    rows={3}
                    value={memberBio}
                    onChange={(e) => setMemberBio(e.target.value)}
                    placeholder="Quelques lignes sur son parcours et ses réalisations..."
                    className="textarea textarea-bordered w-full bg-slate-950 text-white border-slate-700 text-xs rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 rounded-xl shadow-lg mt-2"
                >
                  {editingMemberId ? 'Enregistrer les Modifications' : 'Ajouter à l’Équipe 9G'}
                </button>
              </form>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: SUBSCRIBERS & NEWSLETTER STUDIO                                      */}
        {/* ========================================================================= */}
        {activeTab === 'subscribers' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">
                  Abonnés Enregistrés
                </span>
                <span className="font-display font-black text-2xl text-teal mt-1 block">
                  {subscribers.length}
                </span>
                <span className="text-[10px] text-slate-500 mt-1 block">Base d’audience vérifiée</span>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">
                  Campagnes Diffusées
                </span>
                <span className="font-display font-black text-2xl text-white mt-1 block">
                  {campaigns.length}
                </span>
                <span className="text-[10px] text-slate-500 mt-1 block">Lettres d’information transmises</span>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">
                  Exports Disponibles
                </span>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => exportSubscribersCSV(subscribers)}
                    className="btn btn-xs bg-slate-800 hover:bg-teal hover:text-ink text-white border-none rounded-lg font-bold"
                  >
                    <span className="flex items-center gap-1.5"><IconDownload className="w-3.5 h-3.5" /> Export CSV</span>
                  </button>
                  <button
                    onClick={() => exportSubscribersJSON(subscribers)}
                    className="btn btn-xs bg-slate-800 hover:bg-teal hover:text-ink text-white border-none rounded-lg font-bold"
                  >
                    <span className="flex items-center gap-1.5"><IconDownload className="w-3.5 h-3.5" /> Export JSON</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Newsletter Dispatch Studio */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span className="flex items-center gap-2"><IconMail className="w-5 h-5 text-teal" /> Diffusion Newsletter</span>
                <span className="text-[11px] font-mono rounded bg-teal/20 text-teal px-2 py-0.5 font-bold">
                  {subscribers.length} destinataires
                </span>
              </h3>

              <form onSubmit={handleSendNewsletterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Objet de l’E-mail *
                    </label>
                    <input
                      type="text"
                      required
                      value={nlSubject}
                      onChange={(e) => setNlSubject(e.target.value)}
                      placeholder="Ex: 9G MÉDIA — Les 3 reportages de la semaine à ne pas manquer"
                      className="input input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Format de la Lettre
                    </label>
                    <select
                      value={nlTemplate}
                      onChange={(e) => setNlTemplate(e.target.value)}
                      className="select select-bordered w-full bg-slate-950 text-white border-slate-700 text-xs rounded-xl"
                    >
                      <option value="Hebdomadaire Panafricain">Hebdomadaire Panafricain</option>
                      <option value="Flash Info Kinshasa">Flash Info Kinshasa</option>
                      <option value="Grand Format Documentaire">Grand Format Documentaire</option>
                      <option value="Plateau des Jeunes">Plateau des Jeunes</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Texte de prévisualisation (Inbox preview)
                  </label>
                  <input
                    type="text"
                    value={nlPreview}
                    onChange={(e) => setNlPreview(e.target.value)}
                    placeholder="Aperçu visible dans la boîte de messagerie du destinataire..."
                    className="input input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Contenu Rédactionnel de la Newsletter *
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={nlBody}
                    onChange={(e) => setNlBody(e.target.value)}
                    placeholder="Chers lecteurs de 9G MÉDIA,&#10;&#10;Cette semaine à Kinshasa et sur le continent...&#10;&#10;1. Le fleuve Congo en grand format&#10;2. Entretien exclusif sur le Plateau des Jeunes&#10;&#10;Découvrez tous les reportages sur https://9gmedia.com"
                    className="textarea textarea-bordered w-full bg-slate-950 text-white border-slate-700 text-xs leading-relaxed rounded-xl font-sans"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-[11px] text-slate-500">
                    Les liens de désinscription et conformités légales sont appliqués automatiquement.
                  </span>
                  <button
                    type="submit"
                    disabled={isSendingNl}
                    className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 rounded-xl px-6 shadow-lg"
                  >
                    {isSendingNl ? 'Envoi en cours...' : `Diffuser à ${subscribers.length} abonnés`}
                  </button>
                </div>
              </form>
            </div>

            {/* Subscriber Database Table */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h4 className="font-bold text-white text-sm">Liste des Abonnés</h4>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder="Filtrer un e-mail..."
                    className="input input-xs input-bordered bg-slate-950 text-white border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              
              {/* Add & Batch Import Subscribers */}
              <div className="flex flex-col sm:flex-row gap-2">
                <form onSubmit={handleAddSubscriberSubmit} className="flex flex-1 gap-2">
                  <input
                    type="email"
                    required
                    value={newSubEmail}
                    onChange={(e) => setNewSubEmail(e.target.value)}
                    placeholder="Ajouter manuellement un e-mail..."
                    className="input input-sm input-bordered flex-1 bg-slate-950 text-white border-slate-700 text-xs rounded-xl"
                  />
                  <button
                    type="submit"
                    className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 rounded-xl"
                  >
                    <IconPlus className="w-3.5 h-3.5" />
                    <span>Ajouter</span>
                  </button>
                </form>
                <button
                  type="button"
                  onClick={() => {
                    setIsImportModalOpen(true)
                    setImportRawText('')
                    setDetectedEmails([])
                  }}
                  className="btn btn-sm bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 hover:text-white rounded-xl flex items-center gap-1.5 shrink-0"
                >
                  <IconUpload className="w-3.5 h-3.5" />
                  <span>Importer une base</span>
                </button>
              </div>

              {/* Batch Email Import Modal */}
              {isImportModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
                  <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm"
                    onClick={() => setIsImportModalOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0d1117] p-5 sm:p-6 shadow-2xl text-slate-100 flex flex-col max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div>
                        <h3 className="font-bold text-base text-white">Importer une base de contacts e-mails</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          CSV, TXT, JSON ou copier-coller brut de liste d'adresses
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsImportModalOpen(false)}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      >
                        <IconClose className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-4 pt-4">
                      {/* File upload input */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          1. Charger depuis un fichier (.csv, .txt, .json)
                        </label>
                        <input
                          type="file"
                          accept=".csv,.txt,.json,text/plain,text/csv,application/json"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (!file) return
                            const reader = new FileReader()
                            reader.onload = (evt) => {
                              const text = (evt.target?.result as string) || ''
                              setImportRawText(text)
                              const parsed = parseEmailsFromText(text)
                              setDetectedEmails(parsed)
                            }
                            reader.readAsText(file)
                          }}
                          className="file-input file-input-bordered file-input-sm w-full bg-slate-950 text-slate-300 border-slate-700 rounded-xl text-xs"
                        />
                      </div>

                      {/* Raw text area */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          2. Ou coller directement du texte contenant des e-mails
                        </label>
                        <textarea
                          rows={6}
                          value={importRawText}
                          onChange={(e) => {
                            const val = e.target.value
                            setImportRawText(val)
                            const parsed = parseEmailsFromText(val)
                            setDetectedEmails(parsed)
                          }}
                          placeholder="jean.dupont@gmail.com, contact@entreprise.cd&#10;sarah.mutombo@yahoo.fr&#10;..."
                          className="textarea textarea-bordered w-full bg-slate-950 text-white border-slate-700 text-xs rounded-xl font-mono"
                        />
                      </div>

                      {/* Live detection counter */}
                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                        <span className="text-slate-400">Adresses valides uniques détectées :</span>
                        <span className="font-bold font-mono text-teal text-sm">
                          {detectedEmails.length}
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsImportModalOpen(false)}
                          className="btn btn-sm btn-ghost text-slate-400 hover:text-white rounded-xl"
                        >
                          Annuler
                        </button>
                        <button
                          type="button"
                          disabled={detectedEmails.length === 0}
                          onClick={async () => {
                            if (detectedEmails.length === 0) return
                            try {
                              const res = await adminImportSubscribersBatch(detectedEmails, 'Import Fichier CMS')
                              showToast(`${res.addedCount} abonnés ajoutés en base (${res.duplicateCount} doublons ignorés).`)
                              await reloadSubscribers()
                              setIsImportModalOpen(false)
                              setImportRawText('')
                              setDetectedEmails([])
                            } catch {
                              showToast("Erreur lors de l'importation vers la base de données.")
                            }
                          }}
                          className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 disabled:opacity-50 rounded-xl px-5"
                        >
                          Importer {detectedEmails.length > 0 ? `(${detectedEmails.length})` : ''}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}


              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800 border border-slate-800 rounded-xl">
                {filteredSubscribers.map((s) => (
                  <div key={s.id} className="p-2.5 flex items-center justify-between gap-2 text-xs bg-slate-950/40">
                    <div>
                      <p className="font-bold text-white">{s.email}</p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        Inscrit le {new Date(s.subscribedAt).toLocaleDateString('fr-FR')} via {s.source}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteSubscriberClick(s.id)}
                      className="text-slate-500 hover:text-red-400 text-xs p-1"
                      title="Supprimer"
                    >
                      <IconTrash className='w-3.5 h-3.5' />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: AUDIENCE & ANALYTICS                                                 */}
        {/* ========================================================================= */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">
                  Vues Cumulées
                </span>
                <span className="font-display font-black text-3xl text-teal mt-1 block">
                  {totalViews.toLocaleString()}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">Mesuré en base sur les lectures réelles</span>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">
                  Interactions & Partages
                </span>
                <span className="font-display font-black text-3xl text-white mt-1 block">
                  {totalClicks.toLocaleString()}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">Lectures intégrales et partages</span>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">
                  Publications Actives
                </span>
                <span className="font-display font-black text-3xl text-white mt-1 block">
                  {articles.length}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">Articles et reportages en ligne</span>
              </div>
            </div>

            {/* Articles Performance Table */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
              <h3 className="font-bold text-white text-base">Performance Détaillée par Article</h3>
              <div className="overflow-x-auto">
                <table className="table w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Titre de la publication</th>
                      <th className="py-2.5 px-3">Rubrique</th>
                      <th className="py-2.5 px-3">Vues</th>
                      <th className="py-2.5 px-3">Engagement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {analyticsData.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-semibold text-white max-w-sm truncate">{d.title}</td>
                        <td className="py-2.5 px-3 text-slate-400">{d.rubric}</td>
                        <td className="py-2.5 px-3 font-mono text-teal font-bold">{d.views}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{d.clicks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* DEDICATED STUDIO CMS FOOTER (No landing page footer) */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/90 px-6 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-bold text-white tracking-wide">9G MÉDIA Studio CMS</span>
            <span className="text-slate-700">·</span>
            <span className="text-slate-400">Édition Rédactionnelle & Gestion Multimédia</span>
            <span className="text-slate-700">·</span>
            <span className="text-slate-400">Kinshasa, RDC</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-teal">
              <span className="h-2 w-2 rounded-full bg-teal animate-pulse" />
              <span>Système Connecté & Sécurisé</span>
            </span>
            <span className="text-slate-700">·</span>
            <a href={publicSiteUrl} className="text-slate-400 hover:text-teal font-medium transition">
              ← Retour au site public
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
