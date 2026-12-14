import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { NewsDto } from '../../shared/types/api'
import { ArticleCard } from './ArticleCard'
import { Container, Section, SectionHeading } from '../../shared/ui/Section'

export function FeaturedNews({
  featured,
  rest,
}: {
  featured: NewsDto
  rest: NewsDto[]
  onOpen?: (item: NewsDto) => void
}) {
  const { t } = useTranslation()
  const rail = rest.slice(0, 3)
  const more = rest.slice(3, 6)

  return (
    <Section id="articles-recents" className="pt-8 sm:pt-12">
      <Container>
        <SectionHeading
          kicker={t('news.kicker')}
          title={t('home.newsTitle')}
          lead={t('home.newsLead')}
          action={
            <Link
              to="/articles"
              className="inline-flex h-10 items-center rounded-full bg-teal px-5 text-xs font-bold uppercase tracking-wider text-ink shadow hover:bg-teal/80 transition"
            >
              {t('home.allNews')}
            </Link>
          }
        />
        <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <ArticleCard item={featured} variant="lead" />
          </div>
          <div className="flex flex-col justify-between divide-y divide-base-300 rounded-2xl border border-base-300/80 bg-base-100 p-5 shadow-sm lg:col-span-5">
            {rail.map((n) => (
              <ArticleCard key={n.id} item={n} variant="rail" />
            ))}
          </div>
        </div>
        {more.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((n) => (
              <ArticleCard key={n.id} item={n} variant="grid" />
            ))}
          </div>
        ) : null}
      </Container>
    </Section>
  )
}
