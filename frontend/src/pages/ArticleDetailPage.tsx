import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { RUBRICS } from '../shared/config/site'
import { fetchNewsItem } from '../shared/lib/api'
import { formatDate } from '../shared/lib/format'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'
import { SocialShareButtons } from '../shared/ui/SocialShareButtons'
import { BodyText, Container, CoverPanel, ErrorState, Section, Spinner } from '../shared/ui/Section'
import {
  getCurrentUser,
  getArticleLikes,
  toggleArticleLike,
  getArticleComments,
  addArticleComment,
  type UserProfile,
  type CommentItem,
} from '../shared/lib/community'
import { AuthModal } from '../features/auth/AuthModal'

export function ArticleDetailPage() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation()
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [likes, setLikes] = useState({ count: 0, isLiked: false })
  const [comments, setComments] = useState<CommentItem[]>([])
  const [newCommentText, setNewCommentText] = useState('')
  const [commentSuccess, setCommentSuccess] = useState(false)

  const query = useQuery({
    queryKey: ['news-item', slug, i18n.language],
    queryFn: () => fetchNewsItem(slug ?? ''),
    enabled: Boolean(slug),
  })

  useEffect(() => {
    setCurrentUser(getCurrentUser())
    const handleAuth = () => setCurrentUser(getCurrentUser())
    window.addEventListener('9g_auth_change', handleAuth)
    return () => window.removeEventListener('9g_auth_change', handleAuth)
  }, [])

  useEffect(() => {
    if (!slug) return
    setLikes(getArticleLikes(slug))
    setComments(getArticleComments(slug))
  }, [slug])

  if (query.isLoading) return <Spinner label={t('common.loading')} />
  if (query.isError || !query.data) {
    return (
      <Section>
        <Container>
          <ErrorState message={t('common.error')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} />
        </Container>
      </Section>
    )
  }

  const n = query.data
  const rubric = RUBRICS.find((r) => r.slug === n.rubric)
  const shareUrl = typeof window !== 'undefined' ? window.location.href : n.slug

  function handleLike() {
    if (!slug) return
    const res = toggleArticleLike(slug)
    setLikes(res)
  }

  function handlePostComment(e: React.FormEvent) {
    e.preventDefault()
    if (!slug || !newCommentText.trim()) return

    if (!currentUser) {
      setAuthModalOpen(true)
      return
    }

    const added = addArticleComment(slug, newCommentText, currentUser)
    setComments((prev) => [added, ...prev])
    setNewCommentText('')
    setCommentSuccess(true)
    setTimeout(() => setCommentSuccess(false), 4000)
  }

  return (
    <>
      <CoverPanel tone={n.coverTone} imageUrl={n.imageUrl} className="min-h-[18rem] text-white sm:min-h-[22rem]">
        <Container className="flex min-h-[18rem] flex-col justify-end py-12 sm:min-h-[22rem] sm:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal">
            {rubric ? t(rubric.navKey) : n.rubric}
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{n.title}</h1>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-white/80">
              {t('news.author')} {n.author} · {t('news.published')} {formatDate(n.publishedAt, i18n.language)}
            </p>
            <button
              type="button"
              onClick={handleLike}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition shadow ${
                likes.isLiked ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
              }`}
            >
              <span>{likes.isLiked ? '❤️' : '🤍'}</span>
              <span>{likes.isLiked ? 'J’aime cet article' : 'Liker'} ({likes.count})</span>
            </button>
          </div>
        </Container>
      </CoverPanel>

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
          <div className="space-y-8">
            {/* Embedded YouTube Video if present */}
            {n.youtubeUrl ? (
              <div className="space-y-2">
                <YouTubePlayer url={n.youtubeUrl} title={n.title} />
                <p className="text-xs text-neutral/60 italic">Lecteur Vidéo Officiel 9G MÉDIA (YouTube)</p>
              </div>
            ) : null}

            {/* Custom Image if present and not video */}
            {!n.youtubeUrl && n.imageUrl ? (
              <div className="overflow-hidden rounded-xl border border-base-300 shadow-sm">
                <img src={n.imageUrl} alt={n.title} className="w-full max-h-[480px] object-cover" />
              </div>
            ) : null}

            {/* Article Body */}
            <BodyText text={n.body} className="max-w-3xl text-[17px] leading-8" />

            {/* Like and Social Share bar */}
            <div className="rounded-2xl border border-base-300 bg-base-200/50 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral/60">
                  Partager l’article
                </p>
                <div className="mt-2">
                  <SocialShareButtons title={n.title} url={shareUrl} />
                </div>
              </div>

              <button
                type="button"
                onClick={handleLike}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition shadow ${
                  likes.isLiked ? 'bg-red-500 text-white' : 'bg-base-100 text-ink hover:bg-base-300'
                }`}
              >
                <span>{likes.isLiked ? '❤️ Vous avez aimé' : '🤍 J’aime cet article'}</span>
                <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs font-extrabold">
                  {likes.count}
                </span>
              </button>
            </div>

            {/* Comments Section */}
            <div className="border-t border-base-300 pt-8">
              <h3 className="font-display text-2xl font-bold text-ink mb-1">
                Commentaires & Réactions ({comments.length})
              </h3>
              <p className="text-xs text-neutral/60 mb-6">
                Participez à la discussion publique avec les journalistes et la communauté panafricaine.
              </p>

              {/* Comment Input / Auth Gate */}
              <div className="rounded-2xl border border-base-300 bg-base-200/50 p-5 mb-8">
                {currentUser ? (
                  <form onSubmit={handlePostComment} className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-neutral/70">
                      <div className="flex items-center gap-2">
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="h-6 w-6 rounded-full object-cover border border-teal"
                        />
                        <span>
                          Connecté en tant que <strong className="text-ink">{currentUser.name}</strong>
                        </span>
                      </div>
                      <span className="text-[11px] text-teal font-semibold">Membre vérifié</span>
                    </div>

                    <textarea
                      rows={3}
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Exprimez votre avis, posez une question ou partagez une information..."
                      required
                      className="w-full rounded-xl border border-base-300 bg-base-100 p-3.5 text-sm text-ink placeholder-neutral/40 focus:border-teal focus:outline-none"
                    />

                    {commentSuccess && (
                      <p className="text-xs font-semibold text-teal-deep">
                        ✓ Votre commentaire a été publié avec succès !
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="rounded-lg bg-teal px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-teal-light transition shadow"
                      >
                        Publier mon commentaire
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="text-center py-4">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-teal/15 text-teal mb-2">
                      💬
                    </div>
                    <h4 className="text-sm font-bold text-ink">
                      Vous souhaitez laisser un commentaire ou réagir ?
                    </h4>
                    <p className="mt-1 text-xs text-neutral/70 max-w-md mx-auto">
                      Un compte gratuit est nécessaire pour garantir des débats respectueux et vérifiés.
                    </p>
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        className="rounded-lg bg-teal px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-teal-light transition shadow"
                      >
                        Créer un compte ou se connecter
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* List of comments */}
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-center py-6 text-xs text-neutral/50 italic">
                    Aucun commentaire pour l'instant. Soyez le premier à donner votre avis !
                  </p>
                ) : (
                  comments.map((comm) => (
                    <div
                      key={comm.id}
                      className="rounded-xl border border-base-300 bg-base-100 p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={comm.authorAvatar}
                            alt={comm.authorName}
                            className="h-7 w-7 rounded-full object-cover bg-teal/20"
                          />
                          <div>
                            <span className="text-xs font-bold text-ink">{comm.authorName}</span>
                            <span className="ml-2 text-[10px] text-neutral/50">
                              {new Date(comm.createdAt).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                        {comm.likes > 0 && (
                          <span className="text-[11px] font-semibold text-neutral/60">
                            ❤️ {comm.likes}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-neutral/85 leading-relaxed pl-9">
                        {comm.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="border border-base-300 bg-base-200 p-5 text-center rounded-xl">
              <p className="text-sm font-medium text-ink">{t('news.share')}</p>
              <div className="mt-4 flex justify-center">
                <QRCodeSVG value={shareUrl} size={140} fgColor="#041C1C" />
              </div>
              {rubric ? (
                <Link to={rubric.path} className="mt-4 inline-block text-sm font-semibold text-teal-deep hover:underline">
                  {t(rubric.navKey)} →
                </Link>
              ) : null}
            </div>
          </aside>
        </Container>
      </Section>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user)
          setAuthModalOpen(false)
        }}
      />
    </>
  )
}
