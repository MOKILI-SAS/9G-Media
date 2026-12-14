import { useQuery } from '@tanstack/react-query'
import { fetchTeamMembers, resolveMediaUrl } from '../shared/lib/api'
import { usePageSeo } from '../shared/lib/seo'
import { Container, PageHero, Section } from '../shared/ui/Section'

export interface TeamMember {
  id: string
  name: string
  role: string
  photoUrl: string
  bio?: string
}

export const DEFAULT_TEAM: TeamMember[] = [
  {
    id: 'tm-dede',
    name: 'Dédé Tshibangu',
    role: 'Rédacteur en chef, Journaliste - Reporter, Présentateur & Animateur',
    photoUrl: '/equipe/dede-tshibangu.jpeg',
    bio: 'Pilote la ligne éditoriale, présente les émissions phares de 9G MÉDIA et réalise les grands reportages de terrain.',
  },
  {
    id: 'tm-leonardo',
    name: 'Leonardo Mbuyamba',
    role: 'Réalisateur, Graphiste, Photographe & Animateur',
    photoUrl: '/equipe/leonardo-mbuyamba.jpeg',
    bio: 'Supervise la création visuelle, la réalisation de plateau TV et l’habillage graphique de toutes nos émissions.',
  },
  {
    id: 'tm-dharima',
    name: 'Dharima Isaiah',
    role: 'Designer, Graphiste, Photographe',
    photoUrl: '/equipe/dharima-isaiah.jpeg',
    bio: 'Conçoit les éléments de marque, les chartes visuelles et produit les reportages photo pour le média.',
  },
  {
    id: 'tm-guylain',
    name: 'Guylain Muanda',
    role: 'Opérateur de prise de vue',
    photoUrl: '/equipe/guylain-muanda.jpeg',
    bio: 'Captures d’images haute définition sur le terrain et en studio pour l’ensemble des productions de la rédaction.',
  },
  {
    id: 'tm-monyanyo',
    name: 'Monyanyo Mabwa',
    role: 'Développeur Web',
    photoUrl: '/equipe/monyanyo-mabwa.jpeg',
    bio: 'Développe et maintient l’infrastructure digitale, la plateforme web 9G MÉDIA et l’Espace Administration CMS.',
  },
  {
    id: 'tm-wilson',
    name: 'Wilson Madaumba',
    role: 'Community Manager',
    photoUrl: '/equipe/wilson-madaumba.jpeg',
    bio: 'Gère la distribution sociale (Facebook, Instagram, TikTok) et anime la communauté de la rédaction et de la diaspora.',
  },
]

export function EquipePage() {
  usePageSeo({
    title: 'L’Équipe Rédactionnelle & Technique — 9G MÉDIA',
    description:
      'Journalistes, réalisateurs, designers et techniciens qui façonnent l’information panafricaine depuis Kinshasa.',
    path: '/equipe',
  })

  const query = useQuery({
    queryKey: ['team'],
    queryFn: fetchTeamMembers,
  })

  const team: TeamMember[] =
    query.data && query.data.length > 0
      ? query.data.map((m) => ({
          id: m.id,
          name: m.name,
          role: m.role,
          photoUrl: m.photoUrl,
          bio: m.bio ?? undefined,
        }))
      : DEFAULT_TEAM

  return (
    <>
      <PageHero
        kicker="Rédaction & Production · Kinshasa"
        title="L’Équipe 9G MÉDIA"
        lead="Journalistes, réalisateurs, designers et techniciens : les visages et les talents qui façonnent l’information panafricaine au quotidien depuis Kinshasa."
      />

      <Section className="bg-base-100 py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => (
              <div
                key={m.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-teal/50"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-ink">
                  <img
                    src={resolveMediaUrl(m.photoUrl)}
                    alt={m.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = '/equipe/dede-tshibangu.jpeg'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="inline-block rounded-md bg-teal px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
                      9G MÉDIA
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold text-ink group-hover:text-teal-deep transition">
                    {m.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-teal-deep">
                    {m.role}
                  </p>
                  {m.bio ? (
                    <p className="mt-3 text-sm text-neutral/70 leading-relaxed flex-1">
                      {m.bio}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
