import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { NewsDto } from '../../shared/types/api'
import { ArticleCard } from './ArticleCard'
import { Container, Section, SectionHeading } from '../../shared/ui/Section'

export function FeaturedNews({
  featured,
  rest,
  onOpen,
}: {
  featured: NewsDto
  rest: NewsDto[]
  onOpen?: (item: NewsDto) => void
}) {
  const { t } = useTranslation()
  const rail = rest.slice(0, 3)
  const more = rest.slice(3, 6)

  return (
    <Section id="a-la-une">
      <Container>
        <SectionHeading
          kicker={t('news.kicker')}
          title={t('home.newsTitle')}
          lead={t('home.newsLead')}
          action={
            <Link
              to="/articles"
              className="inline-flex h-11 items-center rounded-full bg-teal px-5 text-sm font-semibold text-ink hover:bg-teal/90"
            >
              {t('home.allNews')}
            </Link>
          }
        />
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ArticleCard item={featured} variant="lead" onOpen={onOpen} />
          </div>
          <div className="divide-y divide-base-300 lg:col-span-5">
            {rail.map((n) => (
              <ArticleCard key={n.id} item={n} variant="rail" onOpen={onOpen} />
            ))}
          </div>
        </div>
        {more.length > 0 ? (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((n) => (
              <ArticleCard key={n.id} item={n} variant="grid" onOpen={onOpen} />
            ))}
          </div>
        ) : null}
        <div className="mt-10 text-center">
          <Link to="/articles" className="text-sm font-semibold text-teal-deep hover:underline">
            {t('home.readAllArticles')} →
          </Link>
        </div>
      </Container>
    </Section>
  )
}
