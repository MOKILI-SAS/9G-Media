import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { NewsDto } from '../../shared/types/api'
import { ArticleCard } from './ArticleCard'
import { Container, Section, SectionHeading } from '../../shared/ui/Section'

export function ArtistsSection({ items }: { items: NewsDto[]; onOpen?: (item: NewsDto) => void }) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  return (
    <Section className="bg-base-200/50" id="plateau-des-jeunes">
      <Container>
        <SectionHeading
          kicker={t('home.artistsKicker')}
          title={t('home.artistsTitle')}
          lead={t('home.artistsLead')}
          action={
            <Link to="/plateau-des-jeunes" className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-deep hover:text-teal transition">
              <span>{t('nav.plateau')}</span>
              <span>→</span>
            </Link>
          }
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 3).map((n) => (
            <ArticleCard key={n.id} item={n} variant="grid" />
          ))}
        </div>
      </Container>
    </Section>
  )
}
