import { Link } from 'react-router-dom'
import { Container, PageHero, Section } from '../shared/ui/Section'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'

interface EmissionShow {
  id: string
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
    title: 'Tasizomo',
    kicker: 'Débats & Société',
    tagline: 'L’émission de confrontation d’idées, d’analyse et de vérité.',
    description:
      'Chaque semaine, Tasizomo réunit acteurs politiques, analystes et observateurs de la société civile pour décrypter sans langue de bois les grands dossiers congolais et panafricains.',
    host: 'Présenté par Dédé Tshibangu',
    path: '/tasizomo',
    youtubeId: 'dQw4w9WgXcQ',
    badge: 'Hebdomadaire',
    coverUrl: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ntoki-ya-kongo',
    title: 'NTOKI YA KONGO',
    kicker: 'Art & Création',
    tagline: 'Le sanctuaire de la culture congolaise et du génie africain.',
    description:
      'De la rumba classée au patrimoine immatériel de l’UNESCO aux arts visuels contemporains, Ntoki ya Kongo célèbre les créateurs, sculpteurs, écrivains et musiciens du continent.',
    host: 'Réalisation Leonardo Mbuyamba',
    path: '/ntoki-ya-kongo',
    youtubeId: 'dQw4w9WgXcQ',
    badge: 'Culture',
    coverUrl: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'plateau-jeunes',
    title: 'Plateau des Jeunes',
    kicker: 'Relève & Avenir',
    tagline: 'La parole à ceux qui construisent l’Afrique de demain.',
    description:
      'Une tribune ouverte aux jeunes entrepreneurs, étudiants brillants, artistes émergents et innovateurs tech de Kinshasa et de la diaspora africaine.',
    host: 'Animation Rédaction 9G MÉDIA',
    path: '/plateau-des-jeunes',
    youtubeId: 'dQw4w9WgXcQ',
    badge: 'Jeunesse',
    coverUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'documentaire',
    title: 'Documentaire & Découverte',
    kicker: 'Grand Format',
    tagline: 'Immersion au cœur des réalités et des paysages africains.',
    description:
      'Reportages au long cours explorant les splendeurs touristiques, les trésors cachés du bassin du Congo et les initiatives humaines qui changent la donne.',
    host: 'Production 9G MÉDIA Studio',
    path: '/documentaire',
    youtubeId: 'dQw4w9WgXcQ',
    badge: 'Grand Reportage',
    coverUrl: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'recap-semaine',
    title: 'Récapitulatif de la semaine',
    kicker: 'Synthèse Info',
    tagline: 'L’essentiel de l’actualité africaine en 15 minutes chrono.',
    description:
      'Tous les samedis, retrouvez la synthèse claire et factuelle des événements majeurs de la semaine à Kinshasa, en Afrique et au sein de la diaspora.',
    host: 'Rédaction 9G MÉDIA',
    path: '/recapitulatif',
    badge: 'Chaque Samedi',
    coverUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'portrait',
    title: 'Portrait',
    kicker: 'Trajectoires',
    tagline: 'Raconter la vie de ceux qui font bouger les lignes.',
    description:
      'Des entretiens intimes avec des leaders panafricains, des pionniers du monde des affaires, de la science et de la culture.',
    host: 'Rédaction 9G MÉDIA',
    path: '/portrait',
    badge: 'Mensuel',
    coverUrl: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=800&q=80',
  },
]

export function EmissionsPage() {
  return (
    <>
      <PageHero
        kicker="Grille Télé & Web · Kinshasa"
        title="Nos Émissions & Rendez-vous"
        lead="Plongez dans les programmes phares de 9G MÉDIA : débats de société, célébration culturelle, tribune de la jeunesse et grands documentaires panafricains."
      />

      <Section className="bg-base-100 py-12 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2">
            {EMISSIONS_LIST.map((show) => (
              <div
                key={show.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-sm transition hover:border-teal hover:shadow-xl"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-ink">
                  {show.youtubeId ? (
                    <YouTubePlayer youtubeId={show.youtubeId} title={show.title} className="h-full w-full" />
                  ) : (
                    <img
                      src={show.coverUrl}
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
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
