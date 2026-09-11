import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RUBRICS } from '../shared/config/site'
import { listNews, type CatalogNews } from '../shared/lib/staticCatalog'

interface ArticleClickStat {
  id: string
  title: string
  rubric: string
  views: number
  clicks: number
  publishedAt: string
}

export function CmsDashboardPage() {
  const [activeTab, setActiveTab] = useState<'articles' | 'analytics' | 'editor'>('articles')
  const [searchTerm, setSearchString] = useState('')
  const [selectedRubric, setSelectedRubric] = useState<string>('all')
  const [articles, setArticles] = useState<CatalogNews[]>([])

  // Editor state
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
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Load articles from localStorage and static catalog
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

  useEffect(() => {
    reloadArticles()
  }, [])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Handle slug auto-generation from title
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
    else if (syntax === 'quote') setBody((prev) => prev + '\n\n> "Citation importante..."\n')
    else if (syntax === 'list') setBody((prev) => prev + '\n\n- Premier point\n- Deuxième point\n')
    else if (syntax === 'image') {
      const url = prompt("URL de l'image :", 'https://images.unsplash.com/photo-1577948003101-3c0b8400c0a6')
      if (url) setBody((prev) => prev + `\n\n![Illustration](${url})\n`)
    } else if (syntax === 'youtube') {
      const url = prompt('Lien Vidéo YouTube :', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')
      if (url) {
        setYoutubeUrl(url)
        showToast('Lien YouTube rattaché à la vidéo de la page !')
      }
    }
  }

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) {
      showToast('Le titre et le corps de l’article sont requis.')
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
    showToast(editingId ? 'Article mis à jour avec succès !' : 'Nouvel article publié avec succès !')
    setActiveTab('articles')
  }

  const handleDeleteArticle = (id: string) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet article ?')) return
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

  const filteredArticles = articles.filter((art) => {
    const matchesSearch =
      art.titleFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.excerptFr.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRubric = selectedRubric === 'all' || art.rubric === selectedRubric
    return matchesSearch && matchesRubric
  })

  // Mock analytics calculation based on articles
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
        {/* Toast */}
        {toastMessage ? (
          <div className="fixed top-20 right-6 z-50 rounded-lg bg-teal px-4 py-3 text-ink font-bold shadow-2xl transition animate-bounce">
            {toastMessage}
          </div>
        ) : null}

        {/* Header Dashboard */}
        <header className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="bg-teal text-ink font-bold text-xs uppercase px-2.5 py-1 rounded">Espace No-Code</span>
              <h1 className="text-2xl font-bold text-white tracking-tight">CMS 9G MÉDIA & Analytique</h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Gestion de contenu, publication vidéo YouTube, formatage d’articles et métriques d’audience sans développeur.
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

        {/* Tabs navigation */}
        <div className="flex border-b border-slate-800 mb-6 gap-2">
          <button
            onClick={() => setActiveTab('articles')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'articles'
                ? 'border-teal text-teal'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📰 Tous les Articles ({articles.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'analytics'
                ? 'border-teal text-teal'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📊 Statistique & Clics ({totalClicks} clics)
          </button>
          <button
            onClick={() => setActiveTab('editor')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'editor'
                ? 'border-teal text-teal'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            ✏️ Éditeur d’Article & Vidéo {editingId ? '(Édition)' : ''}
          </button>
        </div>

        {/* TAB 1: ARTICLES LIST */}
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
                  {filteredArticles.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-500">
                        Aucun article trouvé pour cette recherche.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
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
                          {r.slug}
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
                      ▶️ Lien Vidéo YouTube (Pour Tasizomo, Ntoki ya Kongo, etc.)
                    </label>
                    <input
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="input input-bordered w-full bg-slate-900 text-white border-teal/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      🖼️ Image d'illustration (URL)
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
                    placeholder="Une à deux phrases accrocheuses..."
                    className="input input-bordered w-full bg-slate-900 text-white border-slate-700"
                  />
                </div>

                {/* RICH TEXT TOOLBAR */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-2 rounded-t-xl border border-slate-700 border-b-0">
                    <span className="text-xs text-slate-400 font-bold uppercase">Barre de Formatage No-Code :</span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => insertFormatting('bold')}
                        className="btn btn-xs bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                        title="Gras"
                      >
                        <b>B</b> Gras
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('italic')}
                        className="btn btn-xs bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                        title="Italique"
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
                        📋 Liste
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('image')}
                        className="btn btn-xs bg-slate-800 text-teal border-slate-700 hover:bg-slate-700"
                      >
                        🖼️ Image
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('youtube')}
                        className="btn btn-xs bg-slate-800 text-red-400 border-slate-700 hover:bg-slate-700"
                      >
                        ▶️ Vidéo YT
                      </button>
                    </div>
                  </div>
                  <textarea
                    required
                    rows={12}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Rédigez ici votre article avec formatage..."
                    className="textarea textarea-bordered w-full bg-slate-900 text-white border-slate-700 rounded-t-none font-mono text-sm leading-relaxed"
                  />
                </div>
              </div>
            ) : (
              /* PREVIEW MODE */
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 space-y-4">
                <span className="badge bg-teal text-ink font-bold uppercase">{rubric}</span>
                <h2 className="text-2xl font-bold text-white">{title || 'Titre de l’article'}</h2>
                <p className="text-xs text-slate-400">
                  Par {author} · {new Date().toLocaleDateString('fr-FR')}
                </p>
                {youtubeUrl && (
                  <div className="p-3 bg-slate-800 rounded-lg border border-red-900/40 text-red-300 text-xs font-semibold">
                    ▶️ Vidéo YouTube intégrée : {youtubeUrl}
                  </div>
                )}
                {imageUrl && (
                  <img src={imageUrl} alt="Aperçu" className="w-full max-h-80 object-cover rounded-lg" />
                )}
                <div className="whitespace-pre-line text-slate-300 text-base leading-relaxed border-t border-slate-800 pt-4">
                  {body || 'Aperçu du contenu...'}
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
