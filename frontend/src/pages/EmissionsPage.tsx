import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { fetchNews, resolveMediaUrl } from '../shared/lib/api'
import { usePageSeo } from '../shared/lib/seo'
import { Container, PageHero, Section, Spinner } from '../shared/ui/Section'
import { SocialShareButtons } from '../shared/ui/SocialShareButtons'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'

interface EmissionShow {
  id: string
  rubric: string
  title: string
  kicker: string
  tagline: string
  description: string
  host: string
  path: string
  youtubeId?: string
  badge: string
  coverUrl: string
}

const EMISSIONS_LIST: EmissionShow[] = [
  {
    id: 'tasizomo',
    rubric: 'tasizomo',
    title: 'Tasizomo',
    kicker: 'Débats & Société',
    tagline: 'L’émission de confrontation d’idées, d’analyse et de vérité.',
    description:
      'Chaque semaine, Tasizomo réunit acteurs politiques, analystes et observateurs de la société civile pour décrypter sans langue de bois les grands dossiers congolais et panafricains.',
    host: 'Présenté par Dédé Tshibangu',
    path: '/tasizomo',
    youtubeId: '0l2M_k38L5Y',
    badge: 'Hebdomadaire',
    coverUrl: '/hero/hero-3.jpeg',
  },
  {
    id: 'ntoki-ya-kongo',
    rubric: 'ntoki-ya-kongo',
    title: 'NTOKI YA KONGO',
    kicker: 'Art & Création',
    tagline: 'Le sanctuaire de la culture congolaise et du génie africain.',
    description:
      'De la rumba classée au patrimoine immatériel de l’UNESCO aux arts visuels contemporains, Ntoki ya Kongo célèbre les créateurs, sculpteurs, écrivains et musiciens du continent.',
    host: 'Réalisation Leonardo Mbuyamba',
    path: '/ntoki-ya-kongo',
    youtubeId: 'ScMzIvxBSi4',
    badge: 'Culture',
    coverUrl: '/hero/hero-4.jpeg',
  },
  {
    id: 'plateau-jeunes',
    rubric: 'plateau-jeunes',
    title: 'Plateau des Jeunes',
    kicker: 'Relève & Avenir',
    tagline: 'La parole à ceux qui construisent l’Afrique de demain.',
    description:
      'Une tribune ouverte aux jeunes entrepreneurs, étudiants brillants, artistes émergents et innovateurs tech de Kinshasa et de la diaspora africaine.',
    host: 'Animation Rédaction 9G MÉDIA',
    path: '/plateau-des-jeunes',
    youtubeId: '0l2M_k38L5Y',
    badge: 'Jeunesse',
    coverUrl: '/hero/hero-2.jpeg',
  },
  {
    id: 'documentaire',
    rubric: 'documentaire',
    title: 'Documentaire & Découverte',
    kicker: 'Grand Format',
    tagline: 'Immersion au cœur des réalités et des paysages africains.',
    description:
      'Reportages au long cours explorant les splendeurs touristiques, les trésors cachés du bassin du Congo et les initiatives humaines qui changent la donne.',
    host: 'Production 9G MÉDIA Studio',
    path: '/documentaire',
    youtubeId: '7uV8Y3V0q80',
    badge: 'Grand Reportage',
    coverUrl: '/hero/hero-5.jpeg',
  },
  {
    id: 'recap-semaine',
    rubric: 'recap-semaine',
    title: 'Récapitulatif de la semaine',
    kicker: 'Synthèse Info',
    tagline: 'L’essentiel de l’actualité africaine en 15 minutes chrono.',
    description:
      'Tous les samedis, retrouvez la synthèse claire et factuelle des événements majeurs de la semaine à Kinshasa, en Afrique et au sein de la diaspora.',
    host: 'Rédaction 9G MÉDIA',
    path: '/recapitulatif',
    youtubeId: 'ScMzIvxBSi4',
    badge: 'Chaque Samedi',
    coverUrl: '/hero/hero-1.jpg',
  },
  {
    id: 'portrait',
    rubric: 'portrait',
    title: 'Portrait',
    kicker: 'Trajectoires',
    tagline: 'Raconter la vie de ceux qui font bouger les lignes.',
    description:
      'Des entretiens intimes avec des leaders panafricains, des pionniers du monde des affaires, de la science et de la culture.',
    host: 'Rédaction 9G MÉDIA',
    path: '/portrait',
    youtubeId: 'kYJvM9T-Rz8',
    badge: 'Mensuel',
    coverUrl: '/equipe/dede-tshibangu.jpeg',
  },
]

export function EmissionsPage() {
  const { i18n, t } = useTranslation()

  usePageSeo({
    title: 'Émissions & Chaîne YouTube — 9G MÉDIA',
    description:
      'Les programmes vidéos, talks Tasizomo, Ntoki ya Kongo, Plateau des Jeunes et documentaires de terrain 9G MÉDIA depuis Kinshasa.',
    path: '/emissions',
  })

  const query = useQuery({
    queryKey: ['news', i18n.language],
    queryFn: () => fetchNews(),
  })

  const allNews = query.data ?? []
  const videoArticles = useMemo(() => allNews.filter((item) => Boolean(item.youtubeUrl)), [allNews])

  return (
    <>
      <PageHero
        kicker="Grille Télé & Web · Kinshasa"
        title="Nos Émissions & Rendez-vous"
        lead="Plongez dans les programmes phares de 9G MÉDIA : débats de société, célébration culturelle, tribune de la jeunesse et grands documentaires panafricains."
      />

      {query.isLoading && (
        <Section>
          <Container>
            <Spinner label={t('common.loading')} />
          </Container>
        </Section>
      )}

      {/* Dynamic Video Broadcasts from Backend / CMS */}
      {videoArticles.length > 0 && (
        <Section className="bg-ink text-white py-12 sm:py-16 border-b border-teal/20">
          <Container>
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">
                  Vidéos & Épisodes en ligne
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold sm:text-3xl text-white">
                  Dernières Diffusions YouTube
                </h2>
              </div>
              <p className="text-xs text-white/60 max-w-md">
                Lectures directes en streaming haute définition de nos enquêtes, documentaires et débats publiés au CMS.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {videoArticles.map((art) => (
                <div
                  key={art.id}
                  className="rounded-2xl border border-white/10 bg-slate-900/90 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-video w-full bg-black">
                    <YouTubePlayer url={art.youtubeUrl} title={art.title} className="h-full w-full" />
                  </div>
                  <div className="p-6 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-teal/20 text-teal px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {art.rubric}
                      </span>
                      <span className="text-[11px] text-white/50">{art.publishedAt?.slice(0, 10)}</span>
                    </div>
                    <h3 className="font-display mt-2 text-xl font-bold text-white hover:text-teal transition">
                      <Link to={`/lire/${art.slug}`}>{art.title}</Link>
                    </h3>
                    <p className="mt-2 text-xs text-white/75 leading-relaxed line-clamp-3 flex-1">
                      {art.excerpt}
                    </p>
                    <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                      <SocialShareButtons
                        title={art.title}
                        url={typeof window !== 'undefined' ? `${window.location.origin}/lire/${art.slug}` : undefined}
                      />
                      <Link
                        to={`/lire/${art.slug}`}
                        className="text-xs font-bold text-teal hover:underline uppercase tracking-wider shrink-0"
                      >
                        Lire plus →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* Flagship Show Series */}
      <Section className="bg-base-100 py-12 sm:py-16">
        <Container>
          <div className="mb-10 text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-teal-deep">
              Programmes Récurrents
            </span>
            <h2 className="font-display mt-1 text-3xl font-bold text-ink">
              Les Formats Signatures de la Rédaction
            </h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-2">
            {EMISSIONS_LIST.map((show) => {
              const latestMatch = videoArticles.find((v) => v.rubric === show.rubric)
              return (
                <div
                  key={show.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-sm transition hover:border-teal hover:shadow-xl"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-ink">
                    {latestMatch?.youtubeUrl ? (
                      <YouTubePlayer url={latestMatch.youtubeUrl} title={latestMatch.title} className="h-full w-full" />
                    ) : show.youtubeId ? (
                      <YouTubePlayer youtubeId={show.youtubeId} title={show.title} className="h-full w-full" />
                    ) : (
                      <img
                        src={resolveMediaUrl(show.coverUrl)}
                        alt={show.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute top-3 left-3 pointer-events-none">
                      <span className="rounded-md bg-teal px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
                        {show.badge}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal">
                      {show.kicker}
                    </span>
                    <h3 className="font-display mt-1 text-2xl font-bold text-ink group-hover:text-teal-deep transition">
                      {show.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-neutral/60">
                      {show.host}
                    </p>
                    <p className="mt-3 text-sm text-neutral/80 leading-relaxed flex-1">
                      {show.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-base-300/80 pt-4">
                      <Link
                        to={show.path}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-deep hover:text-teal transition"
                      >
                        <span>Voir tous les épisodes</span>
                        <span>→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Container>
      </Section>
    </>
  )
}
