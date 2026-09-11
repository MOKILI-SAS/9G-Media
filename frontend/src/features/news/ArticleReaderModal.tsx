import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { NewsDto } from '../../shared/types/api'
import { BodyText, CoverPanel } from '../../shared/ui/Section'
import { YouTubePlayer } from '../../shared/ui/YouTubePlayer'
import { SocialShareButtons } from '../../shared/ui/SocialShareButtons'
import { photoForTone } from '../../shared/config/media'
import { formatDate } from '../../shared/lib/format'
import {
  getCurrentUser,
  getArticleLikes,
  toggleArticleLike,
  getArticleComments,
  addArticleComment,
  type UserProfile,
  type CommentItem,
} from '../../shared/lib/community'
import { AuthModal } from '../auth/AuthModal'

interface ArticleReaderModalProps {
  item: NewsDto | null
  onClose: () => void
}

export function ArticleReaderModal({ item, onClose }: ArticleReaderModalProps) {
  const { i18n } = useTranslation()
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [likes, setLikes] = useState({ count: 0, isLiked: false })
  const [comments, setComments] = useState<CommentItem[]>([])
  const [newCommentText, setNewCommentText] = useState('')
  const [commentSuccess, setCommentSuccess] = useState(false)

  // Listen to auth changes and initial load
  useEffect(() => {
    setCurrentUser(getCurrentUser())
    const handleAuth = () => setCurrentUser(getCurrentUser())
    window.addEventListener('9g_auth_change', handleAuth)
    return () => window.removeEventListener('9g_auth_change', handleAuth)
  }, [])

  // Load likes and comments when item opens
  useEffect(() => {
    if (!item) return
    setLikes(getArticleLikes(item.slug || item.id))
    setComments(getArticleComments(item.slug || item.id))
    setNewCommentText('')
    setCommentSuccess(false)
  }, [item])

  // ESC key to close
  useEffect(() => {
    if (!item) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [item, onClose])

  if (!item) return null

  const photo = item.imageUrl || photoForTone(item.coverTone)
  const isVideo = Boolean(item.youtubeUrl)
  const articleUrl = typeof window !== 'undefined' ? `${window.location.origin}/lire/${item.slug}` : undefined

  function handleLike() {
    if (!item) return
    const res = toggleArticleLike(item.slug || item.id)
    setLikes(res)
  }

  function handlePostComment(e: React.FormEvent) {
    e.preventDefault()
    if (!item || !newCommentText.trim()) return

    if (!currentUser) {
      setAuthModalOpen(true)
      return
    }

    const added = addArticleComment(item.slug || item.id, newCommentText, currentUser)
    setComments((prev) => [added, ...prev])
    setNewCommentText('')
    setCommentSuccess(true)
    setTimeout(() => setCommentSuccess(false), 4000)
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-ink/80 backdrop-blur-md overflow-y-auto animate-fade-in"
        onClick={onClose}
      >
        <div
          className="relative my-auto w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-base-100 shadow-2xl border border-base-300 overflow-hidden text-ink"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Bar */}
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-base-300 bg-base-100/95 px-6 py-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-teal/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-deep">
                {item.rubric}
              </span>
              <span className="text-xs text-neutral/50 hidden sm:inline">
                {formatDate(item.publishedAt, i18n.language)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to={`/lire/${item.slug}`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-base-300 px-3 py-1.5 text-xs font-semibold text-neutral/80 hover:border-teal hover:text-teal-deep transition"
                title="Ouvrir dans une page dédiée"
              >
                <span>Plein écran</span>
                <span>↗</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-neutral/60 hover:bg-base-200 hover:text-ink transition"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Modal Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-10 sm:py-8 space-y-8">
            {/* Title & Author */}
            <div>
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold leading-tight text-ink">
                {item.title}
              </h1>
              <p className="mt-3 text-base text-neutral/80 leading-relaxed font-medium">
                {item.excerpt}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-base-300/80 pb-4">
                <div className="flex items-center gap-2 text-xs text-neutral/60 font-semibold uppercase tracking-wider">
                  <span>Par {item.author}</span>
                  <span>•</span>
                  <span>{formatDate(item.publishedAt, i18n.language)}</span>
                </div>

                {/* Like Button */}
                <button
                  type="button"
                  onClick={handleLike}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition shadow-sm ${
                    likes.isLiked
                      ? 'bg-red-500 text-white shadow-red-500/20'
                      : 'bg-base-200 text-neutral hover:bg-base-300'
                  }`}
                >
                  <span className={`text-base leading-none transition-transform active:scale-125 ${likes.isLiked ? 'scale-110' : ''}`}>
                    {likes.isLiked ? '❤️' : '🤍'}
                  </span>
                  <span>{likes.isLiked ? 'J’aime' : 'Liker'} ({likes.count})</span>
                </button>
              </div>
            </div>

            {/* Video Player or Cover Image */}
            {isVideo ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600 animate-pulse" />
                  <span>Lecteur Vidéo Intégré</span>
                </div>
                <YouTubePlayer url={item.youtubeUrl} title={item.title} />
              </div>
            ) : (
              <CoverPanel tone={item.coverTone} imageUrl={photo} className="aspect-[16/9] w-full" />
            )}

            {/* Article Markdown Body */}
            <div className="prose prose-slate max-w-none text-ink leading-relaxed">
              <BodyText text={item.body} />
            </div>

            {/* Share and Interactivity bar */}
            <div className="rounded-2xl border border-base-300 bg-base-200/60 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral/60">
                  Partager cet article
                </p>
                <div className="mt-2">
                  <SocialShareButtons title={item.title} url={articleUrl} />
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
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">
                    Commentaires & Réactions ({comments.length})
                  </h3>
                  <p className="text-xs text-neutral/60 mt-0.5">
                    Participez au débat démocratique et constructif avec la rédaction et les lecteurs.
                  </p>
                </div>
              </div>

              {/* Comment Form or Auth Gate */}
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
                      <span className="text-[11px] text-teal font-semibold">Membre actif</span>
                    </div>

                    <textarea
                      rows={3}
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Votre point de vue, analyse ou question sur cet article..."
                      required
                      className="w-full rounded-xl border border-base-300 bg-base-100 p-3.5 text-sm text-ink placeholder-neutral/40 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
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
                      Pour préserver la qualité des échanges, un compte gratuit est requis avant de commenter.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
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

              {/* Comments List */}
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-center py-6 text-xs text-neutral/50 italic">
                    Aucun commentaire pour le moment. Soyez le premier à réagir !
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
        </div>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user)
          setAuthModalOpen(false)
        }}
        title="Créer un compte pour commenter"
        subtitle="Rejoignez les lecteurs de 9G MÉDIA pour faire entendre votre voix."
      />
    </>
  )
}
