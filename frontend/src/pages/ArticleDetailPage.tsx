import { useState, useEffect, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { RUBRICS } from '../shared/config/site'
import {
  fetchArticleCommentsApi,
  fetchArticleLikesApi,
  fetchNews,
  fetchNewsItem,
  incrementClicks,
  incrementViews,
  postArticleCommentApi,
  resolveMediaUrl,
  toggleArticleLikeApi,
} from '../shared/lib/api'
import { formatDate } from '../shared/lib/format'
import { usePageSeo } from '../shared/lib/seo'
import { getYouTubeThumbnailUrl } from '../shared/lib/youtube'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'
import { SocialShareButtons } from '../shared/ui/SocialShareButtons'
import { BodyText, Container, CoverPanel, ErrorState, Section, Spinner } from '../shared/ui/Section'
import { getCurrentUser, type UserProfile, type CommentItem } from '../shared/lib/community'
import { AuthModal } from '../features/auth/AuthModal'

export function ArticleDetailPage() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation()
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [likes, setLikes] = useState({ count: 0, isLiked: false })
  const [viewsCount, setViewsCount] = useState(0)
  const [shareCopied, setShareCopied] = useState(false)
  const [comments, setComments] = useState<CommentItem[]>([])
  const [newCommentText, setNewCommentText] = useState('')
  const [commentSuccess, setCommentSuccess] = useState(false)
  const [commentError, setCommentError] = useState<string | null>(null)
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)

  const query = useQuery({
    queryKey: ['news-item', slug, i18n.language],
    queryFn: () => fetchNewsItem(slug ?? ''),
    enabled: Boolean(slug),
  })

  const relatedQuery = useQuery({
    queryKey: ['news', i18n.language],
    queryFn: () => fetchNews(),
  })

  const n = query.data
  const articleJsonLd = useMemo(() => {
    if (!n) return null
    const canonical = `https://9gmedia.com/lire/${n.slug}`
    return {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: n.title,
      description: n.excerpt || n.title,
      datePublished: n.publishedAt || undefined,
      author: { '@type': 'Person', name: n.author },
      publisher: {
        '@type': 'NewsMediaOrganization',
        name: '9G MÉDIA',
        logo: { '@type': 'ImageObject', url: 'https://9gmedia.com/brand/logo-9g.png' },
      },
      mainEntityOfPage: canonical,
      image: n.imageUrl
        ? [resolveMediaUrl(n.imageUrl)]
        : getYouTubeThumbnailUrl(n.youtubeUrl)
        ? [getYouTubeThumbnailUrl(n.youtubeUrl)]
        : ['https://9gmedia.com/brand/logo-9g.png'],
    }
  }, [n])

  const resolvedSeoImage = n?.imageUrl
    ? resolveMediaUrl(n.imageUrl)
    : getYouTubeThumbnailUrl(n?.youtubeUrl) || undefined

  usePageSeo({
    title: n ? `${n.title} — 9G MÉDIA` : 'Article — 9G MÉDIA',
    description: n?.excerpt || t('meta.description'),
    path: slug ? `/lire/${slug}` : '/articles',
    imageUrl: resolvedSeoImage,
    type: n ? 'article' : 'website',
    publishedAt: n?.publishedAt,
    author: n?.author,
    jsonLd: articleJsonLd,
  })

  useEffect(() => {
    setCurrentUser(getCurrentUser())
    const handleAuth = () => setCurrentUser(getCurrentUser())
    window.addEventListener('9g_auth_change', handleAuth)
    return () => window.removeEventListener('9g_auth_change', handleAuth)
  }, [])

  useEffect(() => {
    if (!slug) return
    let active = true

    void incrementViews(slug).then((v) => {
      if (active && typeof v === 'number') {
        setViewsCount(v)
      }
    })
    void fetchArticleLikesApi(slug)
      .then((res) => {
        if (active) setLikes(res)
      })
      .catch(() => {})
    void fetchArticleCommentsApi(slug)
      .then((rows) => {
        if (active) setComments(rows)
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [slug])

  useEffect(() => {
    if (n?.views && viewsCount === 0) {
      setViewsCount(n.views)
    }
  }, [n?.views, viewsCount])

  if (query.isLoading) return <Spinner label={t('common.loading')} />
  if (query.isError || !n) {
    return (
      <Section>
        <Container>
          <ErrorState message={t('common.error')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} />
        </Container>
      </Section>
    )
  }

  const rubric = RUBRICS.find((r) => r.slug === n.rubric)
  const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://9gmedia.com/lire/${n.slug}`
  const relatedArticles = (relatedQuery.data ?? []).filter((item) => item.slug !== n.slug).slice(0, 4)

  const wordCount = ((n.body ?? '') + ' ' + (n.excerpt ?? '')).trim().split(/\s+/).filter(Boolean).length
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 180))

  async function handleLike() {
    if (!slug) return
    try {
      const res = await toggleArticleLikeApi(slug)
      setLikes(res)
    } catch {
      // ignore
    }
  }

  function handleCopyShare() {
    if (slug) void incrementClicks(slug)
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl)
      setShareCopied(true)
      setTimeout(() => setShareCopied(false), 3000)
    }
  }

  async function submitCommentNow() {
    if (!slug || !newCommentText.trim()) return
    setIsSubmittingComment(true)
    setCommentError(null)
    try {
      const added = await postArticleCommentApi(slug, newCommentText.trim())
      setComments((prev) => [added, ...prev])
      setNewCommentText('')
      setCommentSuccess(true)
      void incrementClicks(slug)
      setTimeout(() => setCommentSuccess(false), 5000)
    } catch {
      setCommentError("Votre session a expiré ou le commentaire est invalide. Reconnectez-vous.")
      setAuthModalOpen(true)
    } finally {
      setIsSubmittingComment(false)
    }
  }

  function handlePostComment(e: React.FormEvent) {
    e.preventDefault()
    setCommentError(null)

    if (newCommentText.trim().length < 2) {
      setCommentError('Veuillez saisir au moins 2 caractères avant de publier.')
      return
    }

    if (!currentUser) {
      setAuthModalOpen(true)
      return
    }

    void submitCommentNow()
  }

  function handleAuthSuccess(newUser: UserProfile) {
    setCurrentUser(newUser)
    setAuthModalOpen(false)
    if (newCommentText.trim().length >= 2) {
      void submitCommentNow()
    }
  }

  return (
    <>
      <CoverPanel tone={n.coverTone} imageUrl={n.imageUrl} youtubeUrl={n.youtubeUrl} className="min-h-[24rem] text-white sm:min-h-[30rem] pt-20 sm:pt-24">
        <Container className="flex min-h-[20rem] flex-col justify-end pb-8 sm:pb-12 sm:min-h-[24rem]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-teal px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink shadow-sm">
              {rubric ? t(rubric.navKey) : n.rubric}
            </span>
            {n.youtubeUrl && (
              <span className="flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
                  <path d="M8 5v14l11-7z" />
                </svg>
                <span>Vidéo YouTube</span>
              </span>
            )}
          </div>

          <h1 className="font-display mt-4 max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl text-white drop-shadow-sm">
            {n.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-white/90">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 text-teal">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>{n.author}</span>
              </span>

              <span>·</span>

              <span className="inline-flex items-center gap-1.5 text-white/80">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 text-teal">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{formatDate(n.publishedAt, i18n.language)}</span>
              </span>

              <span>·</span>

              <span className="inline-flex items-center gap-1.5 text-white/80">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 text-teal">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{readTimeMinutes} min de lecture</span>
              </span>

              <span>·</span>

              <span className="inline-flex items-center gap-1.5 text-white/80">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 text-teal">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <span>{viewsCount} vues</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 backdrop-blur-md border border-white/20 transition"
                title="Partager cet article"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>{shareCopied ? 'Lien copié !' : 'Partager'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleLike()}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition shadow-lg ${
                  likes.isLiked
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-white/15 text-white hover:bg-white/25 backdrop-blur-md border border-white/20'
                }`}
              >
                <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${likes.isLiked ? 'fill-current' : 'fill-none stroke-current stroke-2'}`}>
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>{likes.isLiked ? 'Aimé' : "J'aime"}</span>
                <span className="rounded-full bg-black/20 px-1.5 py-0.2 text-[10px] font-extrabold">{likes.count}</span>
              </button>
            </div>
          </div>
        </Container>
      </CoverPanel>

      <Section className="py-10 sm:py-14">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-10 lg:col-span-8">
            {n.youtubeUrl ? (
              <div className="space-y-3">
                <YouTubePlayer url={n.youtubeUrl} title={n.title} />
                <div className="flex items-center justify-between text-xs text-neutral/60">
                  <span className="italic">Lecteur Vidéo Officiel 9G MÉDIA — Kinshasa</span>
                  <span className="font-semibold text-red-600">HD 1080p</span>
                </div>
              </div>
            ) : null}

            {!n.youtubeUrl && n.imageUrl ? (
              <div className="overflow-hidden rounded-2xl border border-base-300 shadow-sm">
                <img
                  src={resolveMediaUrl(n.imageUrl)}
                  alt={n.title}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                  className="w-full max-h-[500px] object-cover"
                />
              </div>
            ) : null}

            {n.excerpt ? (
              <div className="rounded-r-xl border-l-4 border-teal bg-teal/10 p-5 italic text-lg sm:text-xl font-medium leading-relaxed text-ink/90 shadow-sm">
                {n.excerpt}
              </div>
            ) : null}

            <div className="prose-article">
              <BodyText text={n.body} className="max-w-none text-[17px] sm:text-[18px] leading-relaxed text-ink/90 font-normal" />
            </div>

            <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div onClick={() => slug && void incrementClicks(slug)}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral/70 mb-3">
                    Partager sur vos réseaux :
                  </h4>
                  <SocialShareButtons title={n.title} url={shareUrl} />
                </div>

                <div className="border-t sm:border-t-0 sm:border-l border-base-200 pt-4 sm:pt-0 sm:pl-6 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleLike()}
                    className={`inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition shadow-sm ${
                      likes.isLiked
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'border border-base-300 bg-base-200 text-ink hover:border-red-400 hover:text-red-500'
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className={`h-4 w-4 ${likes.isLiked ? 'fill-current' : 'fill-none stroke-current stroke-2'}`}>
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span>{likes.isLiked ? 'Article aimé' : "J'aime"}</span>
                    <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs font-extrabold">{likes.count}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-base-300 pt-10" id="commentaires">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  Commentaires & Analyses ({comments.length})
                </h3>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-deep">Espace Débat</span>
              </div>
              <p className="text-xs text-neutral/60 mb-6">
                Échangez avec la rédaction et les lecteurs de 9G MÉDIA en Afrique et dans la diaspora.
              </p>

              <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm mb-10">
                <form onSubmit={handlePostComment} className="space-y-4">
                  {currentUser ? (
                    <div className="flex items-center justify-between text-xs pb-3 border-b border-base-200">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={resolveMediaUrl(currentUser.avatar)}
                          alt={currentUser.name}
                          className="h-7 w-7 rounded-full object-cover border border-teal"
                        />
                        <span>
                          Connecté en tant que <strong className="text-ink">{currentUser.name}</strong>
                        </span>
                      </div>
                      <span className="rounded-full bg-teal/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-teal-deep">
                        Membre vérifié
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 pb-2 text-xs text-neutral/70">
                      <span className="flex h-2 w-2 rounded-full bg-teal animate-pulse" />
                      <span className="font-semibold text-ink">Laisser un commentaire ou réagir</span>
                      <span className="text-neutral/45 text-[11px]">— Rédigez librement, connectez-vous à l'envoi</span>
                    </div>
                  )}

                  <div>
                    <textarea
                      rows={3}
                      value={newCommentText}
                      onChange={(e) => {
                        setNewCommentText(e.target.value)
                        setCommentError(null)
                      }}
                      placeholder="Partagez votre point de vue, une information complémentaire ou votre analyse..."
                      className="w-full rounded-xl border border-base-300 bg-base-50 p-4 text-sm text-ink placeholder-neutral/40 focus:border-teal focus:bg-white focus:outline-none transition leading-relaxed"
                    />
                  </div>

                  {commentError && (
                    <p className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 shrink-0">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{commentError}</span>
                    </p>
                  )}

                  {commentSuccess && (
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                      <span className="text-base font-bold text-emerald-600">✓</span>
                      <span>Votre commentaire a été enregistré et publié sur l'article.</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] text-neutral/50">
                      Modération éditoriale active · Respect des règles de la communauté
                    </span>
                    <button
                      type="submit"
                      disabled={isSubmittingComment}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-teal px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-ink shadow hover:bg-teal/80 transition disabled:opacity-60"
                    >
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                      </svg>
                      <span>{isSubmittingComment ? 'Publication...' : 'Publier mon commentaire'}</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="space-y-4">
                {comments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-base-300 py-10 text-center">
                    <p className="text-sm font-medium text-neutral/60">Aucun commentaire pour l'instant.</p>
                    <p className="text-xs text-neutral/40 mt-1">Soyez le premier à partager votre analyse sur ce sujet !</p>
                  </div>
                ) : (
                  comments.map((c) => (
                    <article
                      key={c.id}
                      className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs transition hover:border-base-400"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveMediaUrl(c.authorAvatar)}
                            alt={c.authorName}
                            className="h-9 w-9 rounded-full object-cover border border-base-300"
                          />
                          <div>
                            <h4 className="text-sm font-bold text-ink">{c.authorName}</h4>
                            <p className="text-[11px] text-neutral/45">
                              {new Date(c.createdAt).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>

                        <span className="rounded-full bg-base-200 px-2 py-0.5 text-[10px] font-bold text-neutral/60 uppercase">
                          Lecteur 9G
                        </span>
                      </div>

                      <p className="mt-3.5 text-sm leading-relaxed text-ink/85">{c.content}</p>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
              <h3 className="font-bold text-xs uppercase tracking-wider text-ink mb-1">
                Partage Mobile & QR Code
              </h3>
              <p className="text-xs text-neutral/60 mb-4">
                Scannez pour lire instantanément cet article sur votre smartphone.
              </p>
              <div className="flex justify-center p-4 bg-white rounded-xl border border-base-200">
                <QRCodeSVG value={shareUrl} size={150} level="M" />
              </div>
            </div>

            {relatedArticles.length > 0 && (
              <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
                <h3 className="font-bold text-xs uppercase tracking-wider text-teal-deep mb-4 pb-2 border-b border-base-200">
                  À Découvrir Également
                </h3>
                <div className="space-y-4">
                  {relatedArticles.map((item) => (
                    <Link
                      key={item.id}
                      to={`/lire/${item.slug}`}
                      className="group flex gap-3 pb-3 border-b border-base-200 last:border-b-0 last:pb-0"
                    >
                      {item.imageUrl && (
                        <img
                          src={resolveMediaUrl(item.imageUrl)}
                          alt=""
                          className="h-16 w-20 rounded-lg object-cover shrink-0 group-hover:opacity-90 transition"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-deep">
                          {item.rubric}
                        </span>
                        <h4 className="text-xs font-bold leading-snug text-ink group-hover:text-teal-deep line-clamp-2 mt-0.5">
                          {item.title}
                        </h4>
                        <p className="text-[10px] text-neutral/50 mt-1">{formatDate(item.publishedAt, i18n.language)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-teal/30 bg-teal/5 p-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-teal-deep">
                Charte Déontologique 9G MÉDIA
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-neutral/70">
                Informations vérifiées, rigueur d'enquête et perspective panafricaine indépendante. Les opinions exprimées en commentaires engagent leurs auteurs.
              </p>
              <div className="mt-4 pt-3 border-t border-teal/20">
                <Link to="/contact" className="text-xs font-bold text-teal-deep hover:underline">
                  Contacter la rédaction de Kinshasa →
                </Link>
              </div>
            </div>
          </aside>
        </Container>
      </Section>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        title="Créer un compte pour publier votre commentaire"
        subtitle="Un profil gratuit est nécessaire pour signer vos contributions et garantir des échanges constructifs sur 9G MÉDIA."
      />
    </>
  )
}
