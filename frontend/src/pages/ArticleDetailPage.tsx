import { useQuery } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { RUBRICS } from '../shared/config/site'
import { fetchNewsItem } from '../shared/lib/api'
import { formatDate } from '../shared/lib/format'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'
import { SocialShareButtons } from '../shared/ui/SocialShareButtons'
import { BodyText, Container, CoverPanel, ErrorState, Section, Spinner } from '../shared/ui/Section'

export function ArticleDetailPage() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation()
  const query = useQuery({
    queryKey: ['news-item', slug, i18n.language],
    queryFn: () => fetchNewsItem(slug ?? ''),
    enabled: Boolean(slug),
  })

  if (query.isLoading) return <Spinner label={t('common.loading')} />
  if (query.isError || !query.data) {
    return (
      <Section>
        <Container>
          <ErrorState message={t('common.error')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} />
        </Container>
      </Section>
    )
  }

  const n = query.data
  const rubric = RUBRICS.find((r) => r.slug === n.rubric)
  const shareUrl = typeof window !== 'undefined' ? window.location.href : n.slug

  return (
    <>
      <CoverPanel tone={n.coverTone} imageUrl={n.imageUrl} className="min-h-[18rem] text-white sm:min-h-[22rem]">
        <Container className="flex min-h-[18rem] flex-col justify-end py-12 sm:min-h-[22rem] sm:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal">
            {rubric ? t(rubric.navKey) : n.rubric}
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{n.title}</h1>
          <p className="mt-4 text-sm text-white/80">
            {t('news.author')} {n.author} · {t('news.published')} {formatDate(n.publishedAt, i18n.language)}
          </p>
        </Container>
      </CoverPanel>

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-14">
          <div className="space-y-6">
            {/* Embedded YouTube Video if present */}
            {n.youtubeUrl ? (
              <div className="space-y-2">
                <YouTubePlayer url={n.youtubeUrl} title={n.title} />
                <p className="text-xs text-neutral/60 italic">Lecteur Vidéo Officiel 9G MÉDIA (YouTube)</p>
              </div>
            ) : null}

            {/* Custom Image if present */}
            {n.imageUrl ? (
              <div className="overflow-hidden rounded-xl border border-base-300 shadow-sm">
                <img src={n.imageUrl} alt={n.title} className="w-full max-h-[480px] object-cover" />
              </div>
            ) : null}

            {/* Article Body */}
            <BodyText text={n.body} className="max-w-3xl text-[17px] leading-8" />

            {/* Social Share Buttons */}
            <SocialShareButtons title={n.title} url={shareUrl} />
          </div>

          <aside className="h-fit border border-base-300 bg-base-200 p-5 text-center rounded-xl">
            <p className="text-sm font-medium text-ink">{t('news.share')}</p>
            <div className="mt-4 flex justify-center">
              <QRCodeSVG value={shareUrl} size={140} fgColor="#041C1C" />
            </div>
            {rubric ? (
              <Link to={rubric.path} className="mt-4 inline-block text-sm font-semibold text-teal-deep hover:underline">
                {t(rubric.navKey)} →
              </Link>
            ) : null}
          </aside>
        </Container>
      </Section>
    </>
  )
}
