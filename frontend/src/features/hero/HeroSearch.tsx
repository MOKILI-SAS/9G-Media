import { Field, Form, Formik } from 'formik'
import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import * as yup from 'yup'
import { fetchNews, fetchServices } from '../../shared/lib/api'
import type { NewsDto, ServiceDto } from '../../shared/types/api'

type Hit = { kind: 'article' | 'service'; title: string; hint: string; to: string }

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function collectHits(q: string, news: NewsDto[] | undefined, services: ServiceDto[] | undefined): Hit[] {
  if (q.length < 2) return []
  const needle = normalize(q)
  const articles: Hit[] = (news ?? [])
    .filter((n) => normalize(`${n.title} ${n.excerpt} ${n.author}`).includes(needle))
    .slice(0, 4)
    .map((n) => ({ kind: 'article', title: n.title, hint: n.excerpt, to: `/lire/${n.slug}` }))
  const svcs: Hit[] = (services ?? [])
    .filter((s) => normalize(`${s.title} ${s.summary}`).includes(needle))
    .slice(0, 3)
    .map((s) => ({ kind: 'service', title: s.title, hint: s.summary, to: `/services/${s.slug}` }))
  return [...articles, ...svcs]
}

function SearchResults({
  q,
  news,
  services,
  loading,
  onGo,
}: {
  q: string
  news: NewsDto[] | undefined
  services: ServiceDto[] | undefined
  loading: boolean
  onGo: (to: string) => void
}) {
  const { t } = useTranslation()
  const hits = useMemo(() => collectHits(q, news, services), [q, news, services])

  if (q.length < 2) return null

  return (
    <ul
      id="hero-search-results"
      className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-ink/95 shadow-xl backdrop-blur"
      onMouseDown={(event) => event.preventDefault()}
    >
      {loading ? (
        <li className="px-4 py-3 text-sm text-white/70">{t('common.loading')}</li>
      ) : hits.length === 0 ? (
        <li className="px-4 py-3 text-sm text-white/70">{t('search.empty')}</li>
      ) : (
        hits.map((hit) => (
          <li key={hit.to}>
            <button type="button" className="block w-full px-4 py-3 text-left hover:bg-white/10" onClick={() => onGo(hit.to)}>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal">
                {hit.kind === 'article' ? t('search.article') : t('nav.services')}
              </span>
              <span className="mt-1 block text-sm font-semibold text-white">{hit.title}</span>
              <span className="mt-0.5 line-clamp-1 block text-xs text-white/55">{hit.hint}</span>
            </button>
          </li>
        ))
      )}
      <li className="border-t border-white/10">
        <button type="submit" className="block w-full px-4 py-3 text-left text-sm font-semibold text-teal hover:bg-white/10">
          {t('search.allResults')} “{q}”
        </button>
      </li>
    </ul>
  )
}

export function HeroSearch({ className = '' }: { className?: string }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const news = useQuery({ queryKey: ['news', i18n.language], queryFn: () => fetchNews() })
  const services = useQuery({ queryKey: ['services', i18n.language], queryFn: fetchServices })
  const schema = yup.object({
    q: yup.string().trim().min(2, t('search.min')),
  })

  return (
    <Formik
      initialValues={{ q: '' }}
      validationSchema={schema}
      onSubmit={(values) => {
        const q = values.q.trim()
        if (q.length < 2) return
        void navigate(`/recherche?q=${encodeURIComponent(q)}`)
      }}
    >
      {({ values, errors, touched }) => (
        <Form className={`relative w-full max-w-xl mx-auto ${className}`} role="search" autoComplete="off">
          <label className="sr-only" htmlFor="hero-search">
            {t('search.label')}
          </label>
          <div className="flex items-center overflow-hidden rounded-full border border-white/20 bg-black/60 shadow-2xl backdrop-blur-md focus-within:border-[#f25c05] transition-all duration-300">
            <span className="pl-4 pr-1 text-white/50 text-sm select-none" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </span>
            <Field
              id="hero-search"
              name="q"
              type="search"
              placeholder="Rechercher un article, une émission, une vidéo..."
              className="h-11 min-w-0 flex-1 bg-transparent px-3 text-xs sm:text-sm text-white placeholder:text-white/50 focus:outline-none"
              aria-controls="hero-search-results"
            />
            <button
              type="submit"
              className="m-1 inline-flex h-9 shrink-0 items-center rounded-full bg-[#f25c05] hover:bg-[#d94f02] px-4 sm:px-5 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-[#f25c05]/20 transition-all duration-200"
            >
              Rechercher
            </button>
          </div>
          {touched.q && errors.q ? <p className="mt-2 text-xs text-amber-300 text-center">{errors.q}</p> : null}
          <SearchResults
            q={values.q.trim()}
            news={news.data}
            services={services.data}
            loading={news.isLoading || services.isLoading}
            onGo={(to) => void navigate(to)}
          />
        </Form>
      )}
    </Formik>
  )
}
