import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Hero } from '../features/hero/Hero'
import { ArtistsSection } from '../features/news/ArtistsSection'
import { FeaturedNews } from '../features/news/FeaturedNews'
import { ArticleCard } from '../features/news/ArticleCard'
import { fetchNews } from '../shared/lib/api'
import { usePageSeo } from '../shared/lib/seo'
import { Container, ErrorState, Section, Spinner } from '../shared/ui/Section'

const ARTIST_RUBRICS = new Set(['plateau-jeunes'])

const FILTER_TABS = [
  { id: 'all', labelFr: 'Tous les flux', labelEn: 'All feeds' },
  { id: 'actualite', labelFr: 'Actualités & Enquêtes', labelEn: 'News & Investigations' },
  { id: 'documentaire', labelFr: 'Documentaires & Vidéos', labelEn: 'Documentaries & Videos' },
  { id: 'portrait', labelFr: 'Portraits d’Afrique', labelEn: 'African Portraits' },
  { id: 'culture', labelFr: 'Culture & Créativité', labelEn: 'Culture & Arts' },
] as const

export function HomePage() {
  const { t, i18n } = useTranslation()
  const isEn = i18n.language.startsWith('en')
  const [selectedTab, setSelectedTab] = useState<string>('all')

  usePageSeo({
    title: t('meta.title'),
    description: t('meta.description'),
    path: '/',
  })

  const news = useQuery({ queryKey: ['news', i18n.language], queryFn: () => fetchNews() })
  const all = news.data ?? []

  // Hero shows featured articles; Section 2 shows recent articles chronologically
  const heroFeatured = all.filter((n) => n.isFeatured)
  const recentSorted = useMemo(
    () =>
      all
        .filter((n) => !ARTIST_RUBRICS.has(n.rubric))
        .slice()
        .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')),
    [all],
  )
  const recentLead = recentSorted[0]
  const recentRest = recentSorted.slice(1)
  const artistItems = all.filter((n) => ARTIST_RUBRICS.has(n.rubric))

  const filteredFeed = useMemo(() => {
    if (selectedTab === 'all') return all
    if (selectedTab === 'documentaire') {
      return all.filter((n) => n.rubric === 'documentaire' || n.rubric === 'decouverte' || Boolean(n.youtubeUrl))
    }
    if (selectedTab === 'portrait') {
      return all.filter((n) => n.rubric === 'portrait')
    }
    if (selectedTab === 'culture') {
      return all.filter((n) => n.rubric === 'ntoki-ya-kongo' || n.rubric === 'plateau-jeunes')
    }
    if (selectedTab === 'actualite') {
      return all.filter((n) => n.rubric === 'recap-semaine' || n.rubric === 'tasizomo' || n.rubric === 'articles')
    }
    return all
  }, [all, selectedTab])

  return (
    <>
      <Hero articles={heroFeatured.length > 0 ? heroFeatured : all.slice(0, 5)} />

      {news.isLoading ? (
        <Section>
          <Container>
            <Spinner label={t('common.loading')} />
          </Container>
        </Section>
      ) : null}

      {news.isError ? (
        <Section>
          <Container>
            <ErrorState message={t('common.error')} onRetry={() => void news.refetch()} retryLabel={t('common.retry')} />
          </Container>
        </Section>
      ) : null}

      {/* Section 2 : Articles récents */}
      {recentLead ? <FeaturedNews featured={recentLead} rest={recentRest} /> : null}

      {/* Section 3 : Plateau des Jeunes & Voix Émergentes */}
      <ArtistsSection items={artistItems} />

      {/* Section 4 : Le Fil de l’Information & Grands Formats */}
      <Section className="bg-base-100 border-t border-base-300">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-base-300">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-teal-deep">
                Rédaction 9G MÉDIA
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">
                {isEn ? 'Editorial Stream & Field Reports' : 'Le Fil de l’Information & Grands Formats'}
              </h2>
              <p className="text-sm text-neutral/70 mt-1.5 max-w-2xl">
                {isEn
                  ? 'Independent journalism, culture, field documentaries and diaspora perspectives.'
                  : 'Journalisme rigoureux, décryptages panafricains, reportages de terrain et voix de la diaspora.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTab(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    selectedTab === tab.id
                      ? 'bg-teal text-ink shadow'
                      : 'bg-base-200 text-neutral/75 hover:bg-base-300 hover:text-ink'
                  }`}
                >
                  {isEn ? tab.labelEn : tab.labelFr}
                </button>
              ))}
            </div>
          </div>

          {!news.isLoading && filteredFeed.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-base-300 bg-base-200/50 p-10 text-center">
              <p className="font-display text-lg font-bold text-ink">
                {isEn ? 'No articles published in this section yet.' : 'Aucun article publié pour le moment dans cette rubrique.'}
              </p>
              <p className="mt-1.5 text-sm text-neutral/70">
                {isEn
                  ? 'New reports, portraits and shows from our Kinshasa newsroom will appear here as soon as they go live.'
                  : 'Les prochains articles, portraits et émissions de la rédaction 9G MÉDIA apparaîtront ici dès leur publication.'}
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFeed.map((item) => (
                <ArticleCard key={item.id} item={item} variant="grid" />
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/articles"
              className="inline-flex h-12 items-center justify-center rounded-full bg-ink px-8 text-sm font-bold text-white hover:bg-teal hover:text-ink transition shadow-lg"
            >
              {isEn ? 'Explore all published articles →' : 'Explorer tous les articles publiés →'}
            </Link>
          </div>
        </Container>
      </Section>
    </>
  )
}
