import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArticleCard } from '../features/news/ArticleCard'
import { fetchNews } from '../shared/lib/api'
import type { RubricSlug } from '../shared/config/site'
import { Container, EmptyState, ErrorState, PageHero, Section, Spinner } from '../shared/ui/Section'

export function RubricPage({ rubric }: { rubric: RubricSlug }) {
  const { t, i18n } = useTranslation()
  const query = useQuery({
    queryKey: ['news', rubric, i18n.language],
    queryFn: () => fetchNews({ rubric }),
  })

  return (
    <>
      <PageHero kicker={t(`rubrics.${rubric}.kicker`)} title={t(`rubrics.${rubric}.title`)} lead={t(`rubrics.${rubric}.lead`)} />
      <Section>
        <Container>
          {query.isLoading ? <Spinner label={t('common.loading')} /> : null}
          {query.isError ? (
            <ErrorState message={t('common.error')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} />
          ) : null}
          {query.data && query.data.length === 0 ? <EmptyState title={t('news.empty')} /> : null}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {query.data?.map((n) => (
              <ArticleCard key={n.id} item={n} />
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
