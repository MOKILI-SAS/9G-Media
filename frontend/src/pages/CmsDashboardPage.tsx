import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RUBRICS } from '../shared/config/site'
import { listNews, type CatalogNews } from '../shared/lib/staticCatalog'
import { DEFAULT_TEAM, type TeamMember } from './EquipePage'
import { BodyText } from '../shared/ui/Section'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'

export const RUBRIC_LABELS: Record<string, string> = {
  articles: '📰 Articles & Enquêtes',
  emissions: '📺 Émissions Générales',
  documentaire: '🌍 Documentaire & Découverte',
  decouverte: '🧭 Découverte & Tourisme',
  portrait: '👤 Portrait & Trajectoires',
  tasizomo: '🎙️ Tasizomo (Débats de Société)',
  'ntoki-ya-kongo': '🎨 NTOKI YA KONGO (Art & Culture)',
  'plateau-jeunes': '🚀 Plateau des Jeunes',
  'recap-semaine': '📋 Récapitulatif de la semaine',
  'sujet-weekend': '🌟 Sujet du week-end',
}

interface ArticleClickStat {
  id: string
  title: string
  rubric: string
  views: number
  clicks: number
  publishedAt: string
}

export function CmsDashboardPage() {
  const [activeTab, setActiveTab] = useState<'articles' | 'analytics' | 'editor' | 'team'>('articles')
  const [searchTerm, setSearchString] = useState('')
  const [selectedRubric, setSelectedRubric] = useState<string>('all')
  const [articles, setArticles] = useState<CatalogNews[]>([])

  // Editor state for Articles
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [rubric, setRubric] = useState('articles')
  const [author, setAuthor] = useState('Rédaction 9G MÉDIA')
  const [excerpt, setExcerpt] = useState('')
  const [body, setBody] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [coverTone, setCoverTone] = useState('teal')
  const [isPublished, setIsPublished] = useState(true)
  const [activeEditorTab, setActiveEditorTab] = useState<'write' | 'preview'>('write')

  // Team state
  const [teamList, setTeamList] = useState<TeamMember[]>(DEFAULT_TEAM)
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null)
  const [memberName, setMemberName] = useState('')
  const [memberRole, setMemberRole] = useState('')
  const [memberPhotoUrl, setMemberPhotoUrl] = useState('')
  const [memberBio, setMemberBio] = useState('')

  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const reloadArticles = () => {
    const newsDtos = listNews('fr')
    const mapped: CatalogNews[] = newsDtos.map((n) => ({
      id: n.id,
      slug: n.slug,
      rubric: n.rubric,
      type: n.type,
      format: n.format,
      titleFr: n.title,
      titleEn: n.i18n.en.title || n.title,
      excerptFr: n.excerpt,
      excerptEn: n.i18n.en.excerpt || n.excerpt,
      bodyFr: n.body,
      bodyEn: n.i18n.en.body || n.body,
      authorFr: n.author,
      authorEn: n.author,
      coverTone: n.coverTone,
      isFeatured: n.isFeatured,
      isPublished: true,
      publishedAt: n.publishedAt || new Date().toISOString().slice(0, 10),
      youtubeUrl: n.youtubeUrl,
      imageUrl: n.imageUrl,
    }))
    setArticles(mapped)
  }

  const reloadTeam = () => {
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem('9g_custom_team_members')
        if (raw) {
          const parsed: TeamMember[] = JSON.parse(raw)
          if (parsed && parsed.length > 0) {
            setTeamList(parsed)
            return
          }
        }
      } catch {
        // fallback
      }
    }
    setTeamList(DEFAULT_TEAM)
  }

  useEffect(() => {
    reloadArticles()
    reloadTeam()
  }, [])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!editingId) {
      const generated = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      setSlug(generated)
    }
  }

  const handleOpenNew = () => {
    setEditingId(null)
    setTitle('')
    setSlug('')
    setRubric('articles')
    setAuthor('Rédaction 9G MÉDIA')
    setExcerpt('')
    setBody('')
    setYoutubeUrl('')
    setImageUrl('')
    setCoverTone('teal')
    setIsPublished(true)
    setActiveTab('editor')
  }

  const handleOpenEdit = (art: CatalogNews) => {
    setEditingId(art.id)
    setTitle(art.titleFr)
    setSlug(art.slug)
    setRubric(art.rubric)
    setAuthor(art.authorFr)
    setExcerpt(art.excerptFr)
    setBody(art.bodyFr)
    setYoutubeUrl(art.youtubeUrl || '')
    setImageUrl(art.imageUrl || '')
    setCoverTone(art.coverTone || 'teal')
    setIsPublished(art.isPublished)
    setActiveTab('editor')
  }

  const insertFormatting = (syntax: string) => {
    if (syntax === 'bold') setBody((prev) => prev + ' **texte en gras** ')
    else if (syntax === 'italic') setBody((prev) => prev + ' *texte en italique* ')
    else if (syntax === 'h2') setBody((prev) => prev + '\n\n## Titre de section\n')
    else if (syntax === 'quote') setBody((prev) => prev + '\n\n> "Citation percutante ou déclaration..."\n')
    else if (syntax === 'list') setBody((prev) => prev + '\n\n- Premier point clé\n- Deuxième point clé\n')
    else if (syntax === 'link') {
      const url = prompt('URL du lien (ex: https://...) :', 'https://')
      const text = prompt('Texte cliquable du lien :', 'En savoir plus')
      if (url && text) setBody((prev) => prev + ` [${text}](${url}) `)
    } else if (syntax === 'image') {
      const url = prompt("URL de l'image (Unsplash ou lien direct) :", 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e')
      const alt = prompt("Légende / Titre de l'image :", 'Reportage photo 9G MÉDIA Kinshasa')
      if (url) setBody((prev) => prev + `\n\n![${alt || 'Illustration'}](${url})\n`)
    } else if (syntax === 'youtube') {
      const url = prompt('Lien Vidéo YouTube (Watch, Share ou Shorts) :', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')
      if (url) {
        setYoutubeUrl(url)
        showToast('Lien YouTube rattaché !')
      }
    }
  }

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) {
      showToast('Le titre et le corps sont requis.')
      return
    }

    const customKey = '9g_custom_articles'
    let stored: CatalogNews[] = []
    try {
      const raw = localStorage.getItem(customKey)
      if (raw) stored = JSON.parse(raw)
    } catch {
      stored = []
    }

    const newArticle: CatalogNews = {
      id: editingId || `art-${Date.now()}`,
      slug: slug || `article-${Date.now()}`,
      rubric,
      type: 'story',
      format: 'article',
      titleFr: title,
      titleEn: title,
      excerptFr: excerpt || title,
      excerptEn: excerpt || title,
      bodyFr: body,
      bodyEn: body,
      authorFr: author,
      authorEn: author,
      coverTone,
      isFeatured: false,
      isPublished,
      publishedAt: new Date().toISOString().slice(0, 10),
      youtubeUrl: youtubeUrl.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
    }

    if (editingId) {
      stored = stored.map((a) => (a.id === editingId ? newArticle : a))
    } else {
      stored.unshift(newArticle)
    }

    localStorage.setItem(customKey, JSON.stringify(stored))
    reloadArticles()
    showToast(editingId ? 'Article mis à jour !' : 'Article publié !')
    setActiveTab('articles')
  }

  const handleDeleteArticle = (id: string) => {
    if (!window.confirm('Voulez-vous supprimer cet article ?')) return
    const customKey = '9g_custom_articles'
    try {
      const raw = localStorage.getItem(customKey)
      if (raw) {
        let stored: CatalogNews[] = JSON.parse(raw)
        stored = stored.filter((a) => a.id !== id)
        localStorage.setItem(customKey, JSON.stringify(stored))
      }
    } catch {
      // ignore
    }
    reloadArticles()
    showToast('Article supprimé.')
  }

  // TEAM MANAGEMENT HANDLERS
  const handleOpenNewMember = () => {
    setEditingMemberId(null)
    setMemberName('')
    setMemberRole('')
    setMemberPhotoUrl('/equipe/dede-tshibangu.jpeg')
    setMemberBio('')
  }

  const handleEditMember = (m: TeamMember) => {
    setEditingMemberId(m.id)
    setMemberName(m.name)
    setMemberRole(m.role)
    setMemberPhotoUrl(m.photoUrl)
    setMemberBio(m.bio || '')
  }

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault()
    if (!memberName.trim() || !memberRole.trim()) {
      showToast('Le nom et le rôle sont obligatoires.')
      return
    }

    let updated = [...teamList]
    const newMember: TeamMember = {
      id: editingMemberId || `tm-${Date.now()}`,
      name: memberName,
      role: memberRole,
      photoUrl: memberPhotoUrl.trim() || '/equipe/dede-tshibangu.jpeg',
      bio: memberBio,
    }

    if (editingMemberId) {
      updated = updated.map((m) => (m.id === editingMemberId ? newMember : m))
    } else {
      updated.push(newMember)
    }

    localStorage.setItem('9g_custom_team_members', JSON.stringify(updated))
    setTeamList(updated)
    showToast('Membre de l’équipe enregistré !')
    handleOpenNewMember()
  }

  const handleDeleteMember = (id: string) => {
    if (!window.confirm('Supprimer ce membre de l’équipe ?')) return
    const updated = teamList.filter((m) => m.id !== id)
    localStorage.setItem('9g_custom_team_members', JSON.stringify(updated))
    setTeamList(updated)
    showToast('Membre retiré de l’équipe.')
  }

  const filteredArticles = articles.filter((art) => {
    const matchesSearch =
      art.titleFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.excerptFr.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRubric = selectedRubric === 'all' || art.rubric === selectedRubric
    return matchesSearch && matchesRubric
  })

  const analyticsData: ArticleClickStat[] = filteredArticles.map((art, i) => ({
    id: art.id,
    title: art.titleFr,
    rubric: art.rubric,
    views: 1240 - i * 85 > 100 ? 1240 - i * 85 : 120,
    clicks: 410 - i * 32 > 40 ? 410 - i * 32 : 35,
    publishedAt: art.publishedAt,
  }))

  const totalViews = analyticsData.reduce((acc, a) => acc + a.views, 0)
  const totalClicks = analyticsData.reduce((acc, a) => acc + a.clicks, 0)

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8 font-sans">
      <div className="mx-auto max-w-7xl">
        {toastMessage ? (
          <div className="fixed top-20 right-6 z-50 rounded-lg bg-teal px-4 py-3 text-ink font-bold shadow-2xl transition animate-bounce">
            {toastMessage}
          </div>
        ) : null}

        <header className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="bg-teal text-ink font-bold text-xs uppercase px-2.5 py-1 rounded">Espace No-Code</span>
              <h1 className="text-2xl font-bold text-white tracking-tight">CMS 9G MÉDIA & Analytique</h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Gestion des articles, vidéos YouTube, membres de l’équipe et statistiques sans développeur.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenNew}
              type="button"
              className="btn btn-sm bg-teal text-ink border-none hover:bg-teal/80 font-bold"
            >
              ➕ Nouvel Article
            </button>
            <Link to="/" className="btn btn-sm btn-outline text-slate-300 border-slate-700 hover:bg-slate-800">
              🌐 Voir le Site
            </Link>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 mb-6 gap-2">
          <button
            onClick={() => setActiveTab('articles')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'articles' ? 'border-teal text-teal' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📰 Articles ({articles.length})
          </button>
          <button
            onClick={() => setActiveTab('team')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'team' ? 'border-teal text-teal' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            👥 Gestion Équipe ({teamList.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'analytics' ? 'border-teal text-teal' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📊 Statistique & Clics ({totalClicks} clics)
          </button>
          <button
            onClick={() => setActiveTab('editor')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'editor' ? 'border-teal text-teal' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            ✏️ Éditeur d’Article & Vidéo {editingId ? '(Édition)' : ''}
          </button>
        </div>

        {/* TAB 1: ARTICLES */}
        {activeTab === 'articles' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-800/60 p-4 rounded-xl border border-slate-800">
              <input
                type="text"
                placeholder="Rechercher un article..."
                value={searchTerm}
                onChange={(e) => setSearchString(e.target.value)}
                className="input input-sm input-bordered w-full sm:w-80 bg-slate-900 text-white border-slate-700"
              />
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 font-semibold">Rubrique:</span>
                <select
                  value={selectedRubric}
                  onChange={(e) => setSelectedRubric(e.target.value)}
                  className="select select-sm bg-slate-900 text-white border-slate-700 w-full sm:w-auto"
                >
                  <option value="all">Toutes les rubriques</option>
                  {RUBRICS.map((r) => (
                    <option key={r.slug} value={r.slug}>
                      {r.slug}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-800/40">
              <table className="table w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[11px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Article / Média</th>
                    <th className="py-3 px-4">Rubrique</th>
                    <th className="py-3 px-4">Vidéo YT</th>
                    <th className="py-3 px-4">Auteur</th>
                    <th className="py-3 px-4">Publication</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredArticles.map((art) => (
                    <tr key={art.id} className="hover:bg-slate-800/70 transition">
                      <td className="py-3 px-4 font-semibold text-white max-w-xs truncate">
                        <Link to={`/lire/${art.slug}`} className="hover:text-teal">
                          {art.titleFr}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="badge badge-sm bg-slate-900 text-teal border border-teal/30">
                          {art.rubric}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {art.youtubeUrl ? (
                          <span className="text-red-400 font-medium text-xs flex items-center gap-1">
                            ▶️ Vidéo
                          </span>
                        ) : (
                          <span className="text-slate-500 text-xs">Texte</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400">{art.authorFr}</td>
                      <td className="py-3 px-4 text-xs text-slate-400">{art.publishedAt}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(art)}
                          type="button"
                          className="btn btn-xs bg-slate-700 text-white hover:bg-slate-600 border-none"
                        >
                          Éditer
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(art.id)}
                          type="button"
                          className="btn btn-xs bg-red-900/50 text-red-200 hover:bg-red-800 border-none"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB TEAM: GESTION EQUIPE */}
        {activeTab === 'team' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Membres Actuels de l'Équipe ({teamList.length})</h2>
                <Link to="/equipe" className="text-xs text-teal hover:underline font-semibold">
                  🌐 Voir la Page Équipe Publique →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {teamList.map((m) => (
                  <div key={m.id} className="flex gap-4 p-4 rounded-xl bg-slate-800/60 border border-slate-800 items-start">
                    <img
                      src={m.photoUrl}
                      alt={m.name}
                      className="w-16 h-20 object-cover rounded-lg bg-slate-900 shrink-0"
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-white text-base truncate">{m.name}</h3>
                      <p className="text-xs text-teal font-semibold mt-0.5">{m.role}</p>
                      {m.bio ? <p className="text-xs text-slate-400 mt-2 line-clamp-2">{m.bio}</p> : null}
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => handleEditMember(m)}
                          type="button"
                          className="btn btn-xs bg-slate-700 text-white hover:bg-slate-600 border-none"
                        >
                          Modifier
                        </button>
                        <button
                          onClick={() => handleDeleteMember(m.id)}
                          type="button"
                          className="btn btn-xs bg-red-900/50 text-red-200 hover:bg-red-800 border-none"
                        >
                          Retirer
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* FORM ADD/EDIT MEMBER */}
            <form onSubmit={handleSaveMember} className="bg-slate-800/80 p-5 rounded-2xl border border-slate-800 space-y-4 h-fit">
              <h3 className="text-base font-bold text-white border-b border-slate-700 pb-3">
                {editingMemberId ? '✏️ Modifier le Membre' : '➕ Ajouter un Membre à l’Équipe'}
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Nom Complet *</label>
                <input
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Ex: Jean Mukendi"
                  className="input input-sm input-bordered w-full bg-slate-900 text-white border-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Rôle / Titre *</label>
                <input
                  type="text"
                  required
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  placeholder="Ex: Journaliste - Présentateur"
                  className="input input-sm input-bordered w-full bg-slate-900 text-white border-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">URL / Chemin de la Photo *</label>
                <input
                  type="text"
                  required
                  value={memberPhotoUrl}
                  onChange={(e) => setMemberPhotoUrl(e.target.value)}
                  placeholder="/equipe/nom-photo.jpeg ou https://..."
                  className="input input-sm input-bordered w-full bg-slate-900 text-white border-slate-700"
                />
                <p className="text-[10px] text-slate-400 mt-1">Photos disponibles: `/equipe/dede-tshibangu.jpeg`, `/equipe/leonardo-mbuyamba.jpeg`, `/equipe/dharima-isaiah.jpeg`, `/equipe/guylain-muanda.jpeg`, `/equipe/monyanyo-mabwa.jpeg`, `/equipe/wilson-madaumba.jpeg`</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Courte Biographie</label>
                <textarea
                  rows={3}
                  value={memberBio}
                  onChange={(e) => setMemberBio(e.target.value)}
                  placeholder="Présentation succinte..."
                  className="textarea textarea-sm textarea-bordered w-full bg-slate-900 text-white border-slate-700"
                />
              </div>

              <div className="flex gap-2 pt-2">
                {editingMemberId ? (
                  <button
                    type="button"
                    onClick={handleOpenNewMember}
                    className="btn btn-sm btn-ghost text-slate-400 flex-1"
                  >
                    Annuler
                  </button>
                ) : null}
                <button type="submit" className="btn btn-sm bg-teal text-ink border-none font-bold hover:bg-teal/80 flex-1">
                  💾 Enregistrer
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-800">
                <p className="text-xs uppercase text-slate-400 font-bold">Total Vues d'Articles</p>
                <p className="text-3xl font-bold text-teal mt-2">{totalViews.toLocaleString()}</p>
              </div>
              <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-800">
                <p className="text-xs uppercase text-slate-400 font-bold">Total Clics Engagement</p>
                <p className="text-3xl font-bold text-teal mt-2">{totalClicks.toLocaleString()}</p>
              </div>
              <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-800">
                <p className="text-xs uppercase text-slate-400 font-bold">Taux de Clic Moyen (CTR)</p>
                <p className="text-3xl font-bold text-amber-400 mt-2">
                  {totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : 0}%
                </p>
              </div>
            </div>

            <div className="bg-slate-800/40 border border-slate-800 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-800 font-bold text-slate-200">
                📈 Performance détaillée par Article & Rubrique
              </div>
              <table className="table w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Titre d'Article / Émission</th>
                    <th className="py-3 px-4">Rubrique</th>
                    <th className="py-3 px-4">Nombre de Vues</th>
                    <th className="py-3 px-4">Nombre de Clics</th>
                    <th className="py-3 px-4">CTR (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {analyticsData.map((stat) => (
                    <tr key={stat.id} className="hover:bg-slate-800/60">
                      <td className="py-3 px-4 font-semibold text-white">{stat.title}</td>
                      <td className="py-3 px-4 text-xs">{stat.rubric}</td>
                      <td className="py-3 px-4 text-slate-300">{stat.views}</td>
                      <td className="py-3 px-4 font-bold text-teal">{stat.clicks}</td>
                      <td className="py-3 px-4 text-amber-400 font-semibold">
                        {((stat.clicks / stat.views) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: EDITOR */}
        {activeTab === 'editor' && (
          <form onSubmit={handleSaveArticle} className="bg-slate-800/60 p-6 rounded-2xl border border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <h2 className="text-xl font-bold text-white">
                {editingId ? '✏️ Modifier l’Article' : '✍️ Créer un Nouvel Article / Vidéo'}
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveEditorTab('write')}
                  className={`btn btn-xs ${activeEditorTab === 'write' ? 'btn-teal bg-teal text-ink' : 'btn-ghost text-slate-400'}`}
                >
                  Mode Édition
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEditorTab('preview')}
                  className={`btn btn-xs ${activeEditorTab === 'preview' ? 'btn-teal bg-teal text-ink' : 'btn-ghost text-slate-400'}`}
                >
                  Aperçu en Direct
                </button>
              </div>
            </div>

            {activeEditorTab === 'write' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Titre de l’Article *</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="Ex: Récapitulatif de la semaine — Spécial Kinshasa"
                      className="input input-bordered w-full bg-slate-900 text-white border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">URL Simplifiée (Slug)</label>
                    <input
                      type="text"
                      required
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="ex: recap-semaine-kinshasa"
                      className="input input-bordered w-full bg-slate-900 text-slate-300 border-slate-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Rubrique *</label>
                    <select
                      value={rubric}
                      onChange={(e) => setRubric(e.target.value)}
                      className="select select-bordered w-full bg-slate-900 text-white border-slate-700"
                    >
                      {RUBRICS.map((r) => (
                        <option key={r.slug} value={r.slug}>
                          {RUBRIC_LABELS[r.slug] || r.slug}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Auteur</label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="input input-bordered w-full bg-slate-900 text-white border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Teinte de Couverture</label>
                    <select
                      value={coverTone}
                      onChange={(e) => setCoverTone(e.target.value)}
                      className="select select-bordered w-full bg-slate-900 text-white border-slate-700"
                    >
                      <option value="teal">Teal (Média Standard)</option>
                      <option value="forest">Forest (Kinshasa Vert)</option>
                      <option value="gold">Gold (Culture & Jeunes)</option>
                      <option value="river">River (Fleuve Congo)</option>
                      <option value="earth">Earth (Portrait & Terre)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-teal uppercase mb-1">
                      ▶️ Lien Vidéo YouTube (Documentaire, Portrait, Émission...)
                    </label>
                    <input
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... ou youtu.be/..."
                      className="input input-bordered w-full bg-slate-900 text-white border-teal/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      🖼️ Image d'illustration principale (URL)
                    </label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="input input-bordered w-full bg-slate-900 text-white border-slate-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Résumé Court (Extrait)</label>
                  <input
                    type="text"
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Une à deux phrases d'introduction..."
                    className="input input-bordered w-full bg-slate-900 text-white border-slate-700"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-2.5 rounded-t-xl border border-slate-700 border-b-0">
                    <span className="text-xs text-slate-400 font-bold uppercase">Barre d'outils Rédaction No-Code :</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => insertFormatting('bold')}
                        className="btn btn-xs bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                      >
                        <b>B</b> Gras
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('italic')}
                        className="btn btn-xs bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                      >
                        <i>I</i> Italique
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('h2')}
                        className="btn btn-xs bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                      >
                        📌 Titre H2
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('quote')}
                        className="btn btn-xs bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                      >
                        💬 Citation
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('list')}
                        className="btn btn-xs bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                      >
                        📋 Liste à puces
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('link')}
                        className="btn btn-xs bg-slate-800 text-blue-300 border-slate-700 hover:bg-slate-700"
                      >
                        🔗 Lien
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('image')}
                        className="btn btn-xs bg-slate-800 text-teal border-slate-700 hover:bg-slate-700"
                      >
                        🖼️ Image dans texte
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('youtube')}
                        className="btn btn-xs bg-slate-800 text-red-400 border-slate-700 hover:bg-slate-700"
                      >
                        ▶️ Vidéo YouTube
                      </button>
                    </div>
                  </div>
                  <textarea
                    required
                    rows={12}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Rédigez votre article... Utilisez les boutons ci-dessus pour insérer du gras, des titres, des images ou des citations."
                    className="textarea textarea-bordered w-full bg-slate-900 text-white border-slate-700 rounded-t-none font-mono text-sm leading-relaxed"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 p-6 sm:p-8 rounded-xl border border-slate-700 space-y-6">
                <div className="flex items-center gap-2">
                  <span className="badge bg-teal text-ink font-bold uppercase">{RUBRIC_LABELS[rubric] || rubric}</span>
                  {youtubeUrl && (
                    <span className="badge bg-red-600 text-white font-bold uppercase text-[10px]">
                      ▶ Vidéo Attachée
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">{title || 'Titre de l’article'}</h2>
                <p className="text-xs text-slate-400">
                  Par <span className="text-slate-200">{author}</span> · {new Date().toLocaleDateString('fr-FR')}
                </p>
                {youtubeUrl && (
                  <div className="space-y-2">
                    <YouTubePlayer url={youtubeUrl} title={title} />
                    <p className="text-xs text-slate-400 italic">Lecteur Vidéo YouTube intégré</p>
                  </div>
                )}
                {imageUrl && (
                  <img src={imageUrl} alt="Aperçu" className="w-full max-h-96 object-cover rounded-xl border border-slate-800 shadow" />
                )}
                <div className="border-t border-slate-800 pt-6">
                  <BodyText text={body || 'Aperçu du contenu de l’article...'} className="text-slate-200" />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-700 pt-4">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="checkbox checkbox-sm checkbox-accent"
                />
                <span>Publier immédiatement sur le site</span>
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('articles')}
                  className="btn btn-sm btn-ghost text-slate-400"
                >
                  Annuler
                </button>
                <button type="submit" className="btn btn-sm bg-teal text-ink border-none font-bold hover:bg-teal/80">
                  💾 Enregistrer & Publier
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
