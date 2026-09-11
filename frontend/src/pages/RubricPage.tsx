import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArticleCard } from '../features/news/ArticleCard'
import { fetchNews } from '../shared/lib/api'
import type { RubricSlug } from '../shared/config/site'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'
import { SocialShareButtons } from '../shared/ui/SocialShareButtons'
import { Container, EmptyState, ErrorState, PageHero, Section, Spinner } from '../shared/ui/Section'

export function RubricPage({ rubric }: { rubric: RubricSlug }) {
  const { t, i18n } = useTranslation()
  const query = useQuery({
    queryKey: ['news', rubric, i18n.language],
    queryFn: () => fetchNews({ rubric }),
  })

  const items = query.data ?? []
  // Find featured video if any item has youtubeUrl
  const featuredVideoItem = items.find((item) => Boolean(item.youtubeUrl))
  const otherItems = featuredVideoItem ? items.filter((item) => item.id !== featuredVideoItem.id) : items

  return (
    <>
      <PageHero kicker={t(`rubrics.${rubric}.kicker`)} title={t(`rubrics.${rubric}.title`)} lead={t(`rubrics.${rubric}.lead`)} />
      
      {/* Featured Video Theater for video rubrics or items with youtubeUrl */}
      {featuredVideoItem && (
        <section className="bg-ink text-white py-10 sm:py-14 border-b border-teal/20">
          <Container>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <YouTubePlayer url={featuredVideoItem.youtubeUrl} title={featuredVideoItem.title} />
              </div>
              <div className="lg:col-span-4 flex flex-col justify-center">
                <div className="flex items-center gap-2">
                  <span className="bg-red-600 text-white px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                    ▶ À la une
                  </span>
                  <span className="text-teal text-xs font-bold uppercase tracking-widest">
                    {t(`rubrics.${rubric}.title`)}
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl font-bold leading-snug sm:text-3xl text-white">
                  <Link to={`/lire/${featuredVideoItem.slug}`} className="hover:text-teal transition">
                    {featuredVideoItem.title}
                  </Link>
                </h2>
                <p className="mt-3 text-sm text-white/80 leading-relaxed line-clamp-4">
                  {featuredVideoItem.excerpt}
                </p>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <SocialShareButtons
                    title={featuredVideoItem.title}
                    url={typeof window !== 'undefined' ? `${window.location.origin}/lire/${featuredVideoItem.slug}` : undefined}
                  />
                  <div className="mt-4">
                    <Link
                      to={`/lire/${featuredVideoItem.slug}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-teal-light transition"
                    >
                      <span>Lire l'article complet & réactions</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      <Section>
        <Container>
          {query.isLoading ? <Spinner label={t('common.loading')} /> : null}
          {query.isError ? (
            <ErrorState message={t('common.error')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} />
          ) : null}
          {items.length === 0 && !query.isLoading ? <EmptyState title={t('news.empty')} /> : null}
          {otherItems.length > 0 && (
            <div>
              {featuredVideoItem && (
                <h3 className="font-display text-xl font-bold text-ink mb-6 pb-2 border-b border-base-300">
                  Autres articles & reportages ({t(`rubrics.${rubric}.title`)})
                </h3>
              )}
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {otherItems.map((n) => (
                  <ArticleCard key={n.id} item={n} />
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  )
}
