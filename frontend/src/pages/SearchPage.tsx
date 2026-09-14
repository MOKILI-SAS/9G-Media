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
          {/* Prominent Search Input Bar */}
          <div className="mb-10 max-w-2xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const form = e.currentTarget
                const input = form.elements.namedItem('searchQuery') as HTMLInputElement
                if (input && input.value.trim()) {
                  window.location.href = `/recherche?q=${encodeURIComponent(input.value.trim())}`
                }
              }}
              className="relative flex items-center"
            >
              <input
                type="search"
                name="searchQuery"
                defaultValue={q}
                placeholder="Rechercher des vidéos, articles, émissions, services..."
                className="w-full rounded-2xl border border-base-300 bg-base-100 px-5 py-3.5 pl-12 pr-28 text-sm sm:text-base text-ink placeholder-neutral/50 shadow-sm focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30"
              />
              <svg viewBox="0 0 24 24" className="absolute left-4 h-5 w-5 text-neutral/40 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <button
                type="submit"
                className="absolute right-2 rounded-xl bg-teal px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-teal-light transition"
              >
                Chercher
              </button>
            </form>
          </div>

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
