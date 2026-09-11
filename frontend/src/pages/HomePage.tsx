import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Hero } from '../features/hero/Hero'
import { ArtistsSection } from '../features/news/ArtistsSection'
import { FeaturedNews } from '../features/news/FeaturedNews'
import { ServiceCard } from '../features/services/ServiceCard'
import { RUBRICS } from '../shared/config/site'
import { fetchNews, fetchServices } from '../shared/lib/api'
import { fadeUp, stagger } from '../shared/lib/motion'
import { Container, ErrorState, Section, SectionHeading, Spinner } from '../shared/ui/Section'

const ARTIST_RUBRICS = new Set(['plateau-jeunes'])

export function HomePage() {
  const { t, i18n } = useTranslation()
  const reduce = useReducedMotion()
  const services = useQuery({ queryKey: ['services', i18n.language], queryFn: fetchServices })
  const news = useQuery({ queryKey: ['news', i18n.language], queryFn: () => fetchNews() })
  const how = t('home.how', { returnObjects: true }) as Array<{ title: string; text: string }>
  const trust = t('trust.items', { returnObjects: true }) as string[]
  const timeline = t('realizations.items', { returnObjects: true }) as Array<{
    date: string
    title: string
    place: string
    text: string
  }>

  const all = news.data ?? []
  const featured = all.find((n) => n.isFeatured) ?? all[0]
  const infoPool = all.filter((n) => n.slug !== featured?.slug && !ARTIST_RUBRICS.has(n.rubric))
  const artistItems = all.filter((n) => ARTIST_RUBRICS.has(n.rubric))

  return (
    <>
      <Hero />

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
      {featured ? <FeaturedNews featured={featured} rest={infoPool} /> : null}

      <ArtistsSection items={artistItems} />

      <Section>
        <Container>
          <h2 className="font-display text-center text-2xl font-semibold text-ink">{t('trust.title')}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trust.map((item) => (
              <li key={item} className="rounded-xl bg-base-200 p-5 text-sm leading-relaxed text-ink shadow-sm">
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section className="bg-base-200">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="font-display text-5xl font-semibold text-teal sm:text-6xl">{t('stat.value')}</p>
            <p className="mt-3 text-sm text-neutral/60">{t('stat.label')}</p>
          </div>
          <div>
            <p className="text-lg leading-relaxed text-ink">{t('stat.claim')}</p>
            <Link
              to="/articles"
              className="mt-6 inline-flex h-12 items-center rounded-full bg-teal px-6 text-sm font-semibold text-ink hover:bg-teal/90"
            >
              {t('stat.cta')}
            </Link>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeading kicker={t('nav.emissions')} title={t('home.programsTitle')} lead={t('home.programsLead')} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ...RUBRICS.filter((r) => r.slug === 'articles'),
              ...RUBRICS.filter((r) => r.slug !== 'articles' && r.slug !== 'recap-semaine' && r.slug !== 'sujet-weekend'),
            ].map((r) => (
              <Link
                key={r.slug}
                to={r.path}
                className="group flex min-h-[11rem] flex-col rounded-xl border border-base-300 bg-white p-5 transition hover:border-teal"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal">{t(`rubrics.${r.slug}.kicker`)}</p>
                <h3 className="font-display mt-3 text-lg font-semibold leading-snug text-ink">{t(`rubrics.${r.slug}.title`)}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral/65">{t(`rubrics.${r.slug}.lead`)}</p>
                <span className="mt-4 text-xs font-semibold uppercase tracking-wider text-teal-deep">{t('common.read')} →</span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-base-200">
        <Container>
          <SectionHeading
            title={t('home.servicesTitle')}
            lead={t('home.servicesLead')}
            action={
              <Link to="/services" className="text-sm font-semibold text-teal-deep hover:underline">
                {t('home.allServices')} →
              </Link>
            }
          />
          {services.isLoading ? <Spinner label={t('common.loading')} /> : null}
          {services.isError ? (
            <ErrorState message={t('common.error')} onRetry={() => void services.refetch()} retryLabel={t('common.retry')} />
          ) : null}
          {services.data ? (
            <motion.div
              className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              variants={reduce ? undefined : stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              {services.data.map((s) => (
                <motion.div key={s.id} variants={reduce ? undefined : fadeUp}>
                  <ServiceCard service={s} />
                </motion.div>
              ))}
            </motion.div>
          ) : null}
        </Container>
      </Section>

      <Section>
        <Container>
          <h2 className="font-display text-3xl font-semibold text-ink">{t('home.timelineTitle')}</h2>
          <div className="mt-8 flex gap-4 overflow-x-auto pb-4">
            {timeline.map((item) => (
              <article key={item.title} className="min-w-[260px] max-w-xs shrink-0 rounded-xl border border-base-300 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal">{item.date}</p>
                <h3 className="font-display mt-2 font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-ink/70">{item.place}</p>
                <p className="mt-3 text-sm text-neutral/70">{item.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-ink text-white">
        <Container>
          <h2 className="font-display text-3xl font-semibold">{t('home.howTitle')}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {how.map((step, i) => (
              <article key={step.title} className="rounded-xl bg-white/10 p-6">
                <p className="text-sm font-bold text-teal">0{i + 1}</p>
                <h3 className="font-display mt-2 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm text-white/75">{step.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-base-200">
        <Container className="text-center">
          <h2 className="font-display text-3xl font-semibold text-ink">{t('home.finalTitle')}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-neutral/70">{t('home.finalText')}</p>
          <Link
            to="/articles"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-teal px-8 text-sm font-semibold text-ink hover:bg-teal/90"
          >
            {t('home.allNews')}
          </Link>
        </Container>
      </Section>
    </>
  )
}
