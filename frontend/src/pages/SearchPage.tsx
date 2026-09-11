import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { ArticleCard } from '../features/news/ArticleCard'
import { ServiceCard } from '../features/services/ServiceCard'
import { fetchNews, fetchServices } from '../shared/lib/api'
import { Container, EmptyState, PageHero, Section, Spinner } from '../shared/ui/Section'

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function SearchPage() {
  const { t, i18n } = useTranslation()
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const news = useQuery({ queryKey: ['news', i18n.language], queryFn: () => fetchNews() })
  const services = useQuery({ queryKey: ['services', i18n.language], queryFn: fetchServices })
  const needle = normalize(q)

  const articles = useMemo(
    () =>
      q.length < 2
        ? []
        : (news.data ?? []).filter((n) => normalize(`${n.title} ${n.excerpt} ${n.body} ${n.author}`).includes(needle)),
    [news.data, needle, q.length],
  )
  const hits = useMemo(
    () =>
      q.length < 2
        ? []
        : (services.data ?? []).filter((s) => normalize(`${s.title} ${s.summary} ${s.description}`).includes(needle)),
    [services.data, needle, q.length],
  )

  const loading = news.isLoading || services.isLoading
  const empty = !loading && q.length >= 2 && articles.length === 0 && hits.length === 0

  return (
    <>
      <PageHero kicker={t('search.label')} title={q ? `${t('search.results')} “${q}”` : t('search.label')} lead={t('search.lead')} />
      <Section>
        <Container>
          {q.length < 2 ? <EmptyState title={t('search.min')} /> : null}
          {loading ? <Spinner label={t('common.loading')} /> : null}
          {empty ? <EmptyState title={t('search.empty')} action={<Link to="/articles" className="text-sm font-semibold text-teal-deep">{t('home.allNews')} →</Link>} /> : null}
          {articles.length > 0 ? (
            <div className="mb-12">
              <h2 className="font-display text-2xl font-semibold text-ink">{t('nav.articles')}</h2>
              <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((n) => (
                  <ArticleCard key={n.id} item={n} />
                ))}
              </div>
            </div>
          ) : null}
          {hits.length > 0 ? (
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">{t('nav.services')}</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {hits.map((s) => (
                  <ServiceCard key={s.id} service={s} />
                ))}
              </div>
            </div>
          ) : null}
        </Container>
      </Section>
    </>
  )
}
