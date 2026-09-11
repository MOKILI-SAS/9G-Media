import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { NewsDto } from '../../shared/types/api'
import { ArticleCard } from './ArticleCard'
import { Container, Section, SectionHeading } from '../../shared/ui/Section'

export function ArtistsSection({ items, onOpen }: { items: NewsDto[]; onOpen?: (item: NewsDto) => void }) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  return (
    <Section className="bg-base-200" id="plateau-des-jeunes">
      <Container>
        <SectionHeading
          kicker={t('home.artistsKicker')}
          title={t('home.artistsTitle')}
          lead={t('home.artistsLead')}
          action={
            <Link to="/plateau-des-jeunes" className="text-sm font-semibold text-teal-deep hover:underline">
              {t('nav.plateau')} →
            </Link>
          }
        />
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 3).map((n) => (
            <ArticleCard key={n.id} item={n} variant="grid" onOpen={onOpen} />
          ))}
        </div>
      </Container>
    </Section>
  )
}
