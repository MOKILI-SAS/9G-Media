import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArticleCard } from '../features/news/ArticleCard'
import { ArticleReaderModal } from '../features/news/ArticleReaderModal'
import { fetchNews } from '../shared/lib/api'
import type { RubricSlug } from '../shared/config/site'
import type { NewsDto } from '../shared/types/api'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'
import { SocialShareButtons } from '../shared/ui/SocialShareButtons'
import { Container, EmptyState, ErrorState, PageHero, Section, Spinner } from '../shared/ui/Section'
import { getArticleLikes, toggleArticleLike } from '../shared/lib/community'

const DEFAULT_VIDEOS: Record<string, { url: string; title: string; excerpt: string }> = {
  documentaire: {
    url: 'https://www.youtube.com/watch?v=0l2M_k38L5Y',
    title: 'Documentaire Grand Format : Kasavubu & les Voix Libres de Kinshasa',
    excerpt: 'Une immersion inédite au cœur des ateliers de création, des médias de quartier et de la jeunesse de la capitale congolaise.',
  },
  decouverte: {
    url: 'https://www.youtube.com/watch?v=0l2M_k38L5Y',
    title: 'Documentaire Grand Format : Kasavubu & les Voix Libres de Kinshasa',
    excerpt: 'Une immersion inédite au cœur des ateliers de création, des médias de quartier et de la jeunesse de la capitale congolaise.',
  },
  portrait: {
    url: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
    title: 'Portrait Panafricain : Amina K., bâtir à Kinshasa',
    excerpt: 'Ingénieure de la diaspora, elle teste une unité de transformation agricole à Kinshasa. Rigueur, méthode et faits réels.',
  },
  emissions: {
    url: 'https://www.youtube.com/watch?v=kYJvM9T-Rz8',
    title: 'Émission Spéciale 9G : Débats, Idées & Société Panafricaine',
    excerpt: 'Les grandes questions qui traversent la RDC et l’Afrique : économie, souveraineté et culture.',
  },
}

export function RubricPage({ rubric }: { rubric: RubricSlug }) {
  const { t, i18n } = useTranslation()
  const [activeArticle, setActiveArticle] = useState<NewsDto | null>(null)
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null)
  const [likes, setLikes] = useState<{ [key: string]: { count: number; isLiked: boolean } }>({})

  const isCinemaRubric =
    rubric === 'documentaire' || rubric === 'decouverte' || rubric === 'portrait' || rubric === 'emissions'

  const query = useQuery({
    queryKey: ['news', rubric, i18n.language],
    queryFn: () => fetchNews({ rubric }),
  })

  const items = query.data ?? []

  // All video items or items suitable for cinema player
  const videoItems = useMemo(() => {
    return items.filter((item) => Boolean(item.youtubeUrl))
  }, [items])

  // Active playing video item
  const currentVideoItem = useMemo(() => {
    if (selectedVideoId) {
      const found = items.find((it) => it.id === selectedVideoId || it.slug === selectedVideoId)
      if (found) return found
    }
    if (videoItems.length > 0) return videoItems[0]
    if (items.length > 0) return items[0]
    return null
  }, [selectedVideoId, videoItems, items])

  // Resolve video URL to play (custom or flagship fallback)
  const activeVideoUrl =
    currentVideoItem?.youtubeUrl || DEFAULT_VIDEOS[rubric]?.url || 'https://www.youtube.com/watch?v=0l2M_k38L5Y'

  const activeVideoTitle =
    currentVideoItem?.title || DEFAULT_VIDEOS[rubric]?.title || t(`rubrics.${rubric}.title`)

  const activeVideoExcerpt =
    currentVideoItem?.excerpt || DEFAULT_VIDEOS[rubric]?.excerpt || t(`rubrics.${rubric}.lead`)

  const currentKey = currentVideoItem?.slug || currentVideoItem?.id || rubric
  const currentLike = likes[currentKey] ?? getArticleLikes(currentKey)

  function handleVideoLike() {
    const res = toggleArticleLike(currentKey)
    setLikes((prev) => ({ ...prev, [currentKey]: res }))
  }

  return (
    <>
      <PageHero
        kicker={t(`rubrics.${rubric}.kicker`)}
        title={t(`rubrics.${rubric}.title`)}
        lead={t(`rubrics.${rubric}.lead`)}
      />

      {/* Cinema Video Theater occupying the page for video rubrics */}
      {isCinemaRubric && (
        <section className="bg-slate-950 text-white py-8 sm:py-12 border-b border-teal/20 shadow-2xl">
          <Container>
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              {/* Main Cinema Video Screen */}
              <div className="w-full lg:w-8/12">
                <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black">
                  <YouTubePlayer url={activeVideoUrl} title={activeVideoTitle} />
                </div>

                <div className="mt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="bg-red-600 text-white px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow">
                        <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                        LECTEUR CINÉMA 9G
                      </span>
                      <span className="text-teal text-xs font-bold uppercase tracking-widest">
                        {t(`rubrics.${rubric}.title`)}
                      </span>
                    </div>

                    {/* Like button for this video */}
                    <button
                      type="button"
                      onClick={handleVideoLike}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-bold transition shadow ${
                        currentLike.isLiked
                          ? 'bg-red-600 text-white shadow-red-600/30'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      <span>{currentLike.isLiked ? '❤️' : '🤍'}</span>
                      <span>{currentLike.isLiked ? 'Aimé' : 'Liker la vidéo'} ({currentLike.count})</span>
                    </button>
                  </div>

                  <h2 className="font-display mt-3 text-2xl sm:text-3xl font-bold leading-snug text-white">
                    {activeVideoTitle}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-white/80 leading-relaxed font-light">
                    {activeVideoExcerpt}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-3">
                      <span className="text-xs uppercase font-semibold text-white/60">Partager :</span>
                      <SocialShareButtons
                        title={activeVideoTitle}
                        url={typeof window !== 'undefined' ? window.location.href : undefined}
                      />
                    </div>

                    {currentVideoItem && (
                      <button
                        type="button"
                        onClick={() => setActiveArticle(currentVideoItem)}
                        className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-teal-light transition shadow"
                      >
                        <span>Lire l'enquête complète & réactions</span>
                        <span>→</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Episode Playlist Sidebar */}
              <div className="w-full lg:w-4/12 rounded-2xl border border-white/10 bg-slate-900/90 p-5 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                    <span>🎞️</span>
                    <span>Épisodes & Reportages</span>
                  </h3>
                  <span className="rounded bg-teal/20 px-2 py-0.5 text-[11px] font-bold text-teal">
                    {items.length} au total
                  </span>
                </div>

                <div className="mt-4 space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {items.map((ep) => {
                    const isSelected =
                      ep.id === (currentVideoItem?.id ?? '') || ep.slug === (currentVideoItem?.slug ?? '')
                    return (
                      <div
                        key={ep.id}
                        onClick={() => {
                          setSelectedVideoId(ep.id)
                        }}
                        className={`group cursor-pointer rounded-xl p-3 transition border ${
                          isSelected
                            ? 'bg-teal/15 border-teal text-white shadow'
                            : 'bg-black/30 border-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-black">
                            <img
                              src={ep.imageUrl || 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=300&q=80'}
                              alt=""
                              className="h-full w-full object-cover group-hover:scale-105 transition"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <span className="h-6 w-6 rounded-full bg-red-600/90 flex items-center justify-center text-white text-[10px]">
                                ▶
                              </span>
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold leading-snug line-clamp-2 text-white group-hover:text-teal transition">
                              {ep.title}
                            </h4>
                            <p className="mt-1 text-[11px] text-white/50 line-clamp-1">
                              {ep.author}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-[10px] text-teal font-semibold">
                              <span>{isSelected ? '● En cours de lecture' : 'Lancer l’épisode →'}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* Grid of Other Articles / Reportages */}
      <Section>
        <Container>
          {query.isLoading ? <Spinner label={t('common.loading')} /> : null}
          {query.isError ? (
            <ErrorState
              message={t('common.error')}
              onRetry={() => void query.refetch()}
              retryLabel={t('common.retry')}
            />
          ) : null}
          {items.length === 0 && !query.isLoading ? <EmptyState title={t('news.empty')} /> : null}

          {items.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-8 pb-3 border-b border-base-300">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
                  Tous les sujets & enquêtes de la rubrique ({t(`rubrics.${rubric}.title`)})
                </h3>
                <span className="text-xs font-semibold text-neutral/50">
                  {items.length} publications disponibles
                </span>
              </div>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((n) => (
                  <ArticleCard
                    key={n.id}
                    item={n}
                    variant="grid"
                    onOpen={(it) => setActiveArticle(it)}
                  />
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>

      {/* In-Place Article Reader Modal */}
      <ArticleReaderModal
        item={activeArticle}
        onClose={() => setActiveArticle(null)}
      />
    </>
  )
}
