import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ContactForm } from '../features/contact/ContactForm'
import { SITE, SOCIAL } from '../shared/config/site'
import { usePageSeo } from '../shared/lib/seo'
import { BodyText, Container, PageHero, Section } from '../shared/ui/Section'

export function MissionPage() {
  const { t } = useTranslation()
  usePageSeo({
    title: `${t('mission.title')} — 9G MÉDIA`,
    description: t('mission.vision'),
    path: '/mission',
  })
  const points = t('mission.points', { returnObjects: true }) as string[]
  const timeline = t('realizations.items', { returnObjects: true }) as Array<{
    date: string
    title: string
    place: string
    text: string
  }>
  return (
    <>
      <PageHero kicker={t('mission.kicker')} title={t('mission.title')} />
      <Section>
        <Container className="grid gap-10 lg:grid-cols-2">
          <article className="rounded-xl border border-base-300 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-ink">{t('mission.visionTitle')}</h2>
            <p className="mt-4 leading-relaxed text-neutral/75">{t('mission.vision')}</p>
          </article>
          <article className="rounded-xl bg-ink p-6 text-white sm:p-8">
            <h2 className="font-display text-2xl font-bold">{t('mission.missionTitle')}</h2>
            <ol className="mt-4 space-y-4">
              {points.map((p, i) => (
                <li key={p} className="flex gap-3 text-sm leading-relaxed text-white/80">
                  <span className="font-display font-bold text-teal">0{i + 1}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </article>
        </Container>
      </Section>
      <Section className="bg-base-200">
        <Container>
          <h2 className="font-display text-2xl font-bold text-ink">{t('home.timelineTitle')}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {timeline.map((item) => (
              <article key={item.title} className="rounded-xl bg-white p-5">
                <p className="text-xs font-semibold uppercase text-teal">{item.date}</p>
                <h3 className="font-display mt-2 font-bold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-ink/70">{item.place}</p>
                <p className="mt-3 text-sm text-neutral/70">{item.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}

export function ParticiperPage() {
  const { t } = useTranslation()
  const paths = t('participer.paths', { returnObjects: true }) as Array<{ title: string; text: string; to: string }>
  return (
    <>
      <PageHero kicker={t('participer.kicker')} title={t('participer.title')} lead={t('participer.lead')} />
      <Section>
        <Container className="grid gap-5 md:grid-cols-2">
          {paths.map((p) => (
            <Link key={p.to} to={p.to} className="border-t-2 border-teal bg-white p-6 shadow-[0_1px_0_rgba(4,28,28,0.06)] transition hover:bg-base-200">
              <h2 className="font-display text-xl font-bold text-ink">{p.title}</h2>
              <p className="mt-2 text-sm text-neutral/70">{p.text}</p>
            </Link>
          ))}
        </Container>
      </Section>
    </>
  )
}

export function ContactPage() {
  const { t } = useTranslation()
  usePageSeo({
    title: `${t('contact.title')} — 9G MÉDIA`,
    description: t('contact.lead'),
    path: '/contact',
  })
  return (
    <>
      <PageHero kicker={t('contact.kicker')} title={t('contact.title')} lead={t('contact.lead')} />
      <Section>
        <Container className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Contact Direct & Réactif</span>
              <h3 className="font-display mt-1 text-xl font-bold text-ink">Échangez directement sur WhatsApp</h3>
              <p className="mt-2 text-sm text-neutral/80">
                Pour vos propositions de reportages, réservations d'émissions, couvertures événementielles ou partenariats.
              </p>
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href={SITE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#20ba57] transition"
                >
                  <span>Discuter sur WhatsApp</span>
                  <span className="text-white/90">({SITE.phoneDisplay})</span>
                </a>
                <a
                  href={`tel:${SITE.phone}`}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-ink hover:text-white transition"
                >
                  <span>Appeler</span>
                </a>
              </div>
            </div>

            <div className="space-y-3 border-t border-ink/10 pt-4 text-sm text-neutral/80">
              <p className="flex items-center gap-2">
                <span className="font-semibold text-ink">Téléphone :</span>
                <a href={`tel:${SITE.phone}`} className="hover:text-teal font-medium text-ink">
                  {SITE.phoneDisplay} ({SITE.phone})
                </a>
              </p>
              <p className="flex items-center gap-2">
                <span className="font-semibold text-ink">Email Rédaction :</span>
                <a className="link text-teal-deep font-medium" href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
              </p>
              <p className="flex items-start gap-2">
                <span className="font-semibold text-ink">Siège social :</span>
                <span>{SITE.address}</span>
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral/60 mb-3">Réseaux Sociaux 9G MÉDIA :</p>
              <div className="flex flex-wrap gap-2">
                {SOCIAL.map((s) => (
                  <a
                    key={s.href}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center rounded-md border border-ink/20 px-3.5 text-xs font-semibold text-ink hover:bg-ink hover:text-white transition"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <ContactForm />
        </Container>
      </Section>
    </>
  )
}

export function LegalPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHero title={t('legal.title')} />
      <Section>
        <Container className="max-w-3xl">
          <BodyText text={t('legal.body')} />
        </Container>
      </Section>
    </>
  )
}

export function PrivacyPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHero title={t('privacy.title')} />
      <Section>
        <Container className="max-w-3xl">
          <BodyText text={t('privacy.body')} />
        </Container>
      </Section>
    </>
  )
}

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <Section>
      <Container className="text-center">
        <h1 className="font-display text-3xl font-bold text-ink">{t('notFound.title')}</h1>
        <p className="mt-3 text-neutral/70">{t('notFound.lead')}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="inline-flex h-11 items-center border border-ink/15 px-5 text-sm font-semibold text-ink">
            {t('nav.home')}
          </Link>
          <Link to="/services" className="inline-flex h-11 items-center bg-teal px-5 text-sm font-semibold text-ink">
            {t('nav.services')}
          </Link>
        </div>
      </Container>
    </Section>
  )
}
