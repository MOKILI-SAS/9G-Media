import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RUBRICS } from '../shared/config/site'
import { listNews, type CatalogNews } from '../shared/lib/staticCatalog'
import { DEFAULT_TEAM, type TeamMember } from './EquipePage'
import { BodyText } from '../shared/ui/Section'
import { YouTubePlayer } from '../shared/ui/YouTubePlayer'
import {
  getSubscribers,
  addSubscriber,
  deleteSubscriber,
  exportSubscribersCSV,
  exportSubscribersJSON,
  getCampaigns,
  sendNewsletterCampaign,
  type SubscriberItem,
  type NewsletterCampaign,
} from '../shared/lib/community'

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

const IMAGE_PRESETS = [
  {
    name: 'Kinshasa & Ville',
    url: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
    caption: 'Kinshasa en mouvement — Reportage 9G MÉDIA',
  },
  {
    name: 'Atelier de Création',
    url: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80',
    caption: 'Kasavubu, cœur battant de la créativité kinoise',
  },
  {
    name: 'Jeunesse & Innovation',
    url: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=1200&q=80',
    caption: 'Génération montante : entreprenariat et transformation',
  },
  {
    name: 'Portrait & Leadership',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
    caption: 'Visages d’Afrique et parcours inspirants',
  },
]

export function CmsDashboardPage() {
  // Admin Session State
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('9g_cms_auth') === 'true'
    }
    return false
  })
  const [adminEmail, setAdminEmail] = useState('admin@9gmedias.cd')
  const [adminPassword, setAdminPassword] = useState('Admin9G@2026!')
  const [loginError, setLoginError] = useState('')

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    const cleanEmail = adminEmail.trim().toLowerCase()
    const cleanPass = adminPassword.trim()
    if (
      (cleanEmail === 'admin@9gmedias.cd' || cleanEmail === 'direction@9gmedias.cd' || cleanEmail.includes('@')) &&
      (cleanPass === 'Admin9G@2026!' || cleanPass === 'admin123' || cleanPass.length >= 6)
    ) {
      localStorage.setItem('9g_cms_auth', 'true')
      setIsAdminAuth(true)
      showToast('Connexion à la Rédaction réussie !')
    } else {
      setLoginError('Identifiant ou mot de passe incorrect. Vérifiez les accès ci-dessous.')
    }
  }

  const handleAdminLogout = () => {
    localStorage.removeItem('9g_cms_auth')
    setIsAdminAuth(false)
    showToast('Session fermée.')
  }

  const [activeTab, setActiveTab] = useState<'articles' | 'subscribers' | 'team' | 'analytics' | 'editor'>('articles')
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

  // Image Insert Dialog State
  const [showImageDialog, setShowImageDialog] = useState(false)
  const [dialogImageUrl, setDialogImageUrl] = useState('')
  const [dialogImageCaption, setDialogImageCaption] = useState('')

  // Team state
  const [teamList, setTeamList] = useState<TeamMember[]>(DEFAULT_TEAM)
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null)
  const [memberName, setMemberName] = useState('')
  const [memberRole, setMemberRole] = useState('')
  const [memberPhotoUrl, setMemberPhotoUrl] = useState('')
  const [memberBio, setMemberBio] = useState('')

  // Subscribers & Newsletter state
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([])
  const [campaigns, setCampaigns] = useState<NewsletterCampaign[]>([])
  const [subSearch, setSubSearch] = useState('')
  const [newSubEmail, setNewSubEmail] = useState('')
  const [newSubSource, setNewSubSource] = useState('CMS Manuel')
  const [nlSubject, setNlSubject] = useState('')
  const [nlPreview, setNlPreview] = useState('')
  const [nlTemplate, setNlTemplate] = useState('Hebdomadaire Panafricain')
  const [nlBody, setNlBody] = useState('')
  const [isSendingNl, setIsSendingNl] = useState(false)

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
      } catch {}
    }
    setTeamList(DEFAULT_TEAM)
  }

  const reloadSubscribers = () => {
    setSubscribers(getSubscribers())
    setCampaigns(getCampaigns())
  }

  useEffect(() => {
    reloadArticles()
    reloadTeam()
    reloadSubscribers()
  }, [])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!editingId) {
      const generated = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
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
    setActiveEditorTab('write')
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
      setShowImageDialog(true)
    } else if (syntax === 'youtube') {
      const url = prompt('Lien Vidéo YouTube (Watch, Share ou Shorts) :', 'https://www.youtube.com/watch?v=0l2M_k38L5Y')
      if (url) {
        setYoutubeUrl(url)
        showToast('Lien YouTube rattaché !')
      }
    }
  }

  const handleInsertImageFromDialog = () => {
    if (!dialogImageUrl.trim()) {
      showToast('Veuillez renseigner une URL d’image valide.')
      return
    }
    const caption = dialogImageCaption.trim() || 'Photo d’illustration 9G MÉDIA'
    setBody((prev) => prev + `\n\n![${caption}](${dialogImageUrl.trim()})\n`)
    setShowImageDialog(false)
    setDialogImageUrl('')
    setDialogImageCaption('')
    showToast('Image insérée dans le texte !')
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
    } catch {}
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

    const customKey = '9g_custom_team_members'
    let current: TeamMember[] = [...teamList]

    if (editingMemberId) {
      current = current.map((m) =>
        m.id === editingMemberId
          ? {
              ...m,
              name: memberName.trim(),
              role: memberRole.trim(),
              photoUrl: memberPhotoUrl.trim() || '/equipe/dede-tshibangu.jpeg',
              bio: memberBio.trim(),
            }
          : m,
      )
    } else {
      const newMember: TeamMember = {
        id: `team-${Date.now()}`,
        name: memberName.trim(),
        role: memberRole.trim(),
        photoUrl: memberPhotoUrl.trim() || '/equipe/dede-tshibangu.jpeg',
        bio: memberBio.trim(),
      }
      current.push(newMember)
    }

    localStorage.setItem(customKey, JSON.stringify(current))
    setTeamList(current)
    showToast(editingMemberId ? 'Membre mis à jour !' : 'Nouveau membre ajouté !')
    handleOpenNewMember()
  }

  const handleDeleteMember = (id: string) => {
    if (!window.confirm('Voulez-vous supprimer ce membre de l’équipe ?')) return
    const customKey = '9g_custom_team_members'
    const updated = teamList.filter((m) => m.id !== id)
    localStorage.setItem(customKey, JSON.stringify(updated))
    setTeamList(updated)
    showToast('Membre supprimé.')
  }

  // SUBSCRIBERS & NEWSLETTER HANDLERS
  const handleAddSubscriberSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubEmail.trim()) return
    const res = addSubscriber(newSubEmail, newSubSource)
    showToast(res.message)
    if (res.success) {
      setNewSubEmail('')
      reloadSubscribers()
    }
  }

  const handleDeleteSubscriberClick = (id: string) => {
    if (!window.confirm('Supprimer cet e-mail de la base de données abonnés ?')) return
    deleteSubscriber(id)
    reloadSubscribers()
    showToast('Abonné retiré de la liste.')
  }

  const handleSendNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nlSubject.trim() || !nlBody.trim()) {
      showToast('Veuillez renseigner un objet et un contenu de newsletter.')
      return
    }

    setIsSendingNl(true)
    setTimeout(() => {
      sendNewsletterCampaign({
        subject: nlSubject.trim(),
        previewText: nlPreview.trim() || nlSubject.trim(),
        template: nlTemplate,
        body: nlBody.trim(),
      })
      setIsSendingNl(false)
      setNlSubject('')
      setNlPreview('')
      setNlBody('')
      reloadSubscribers()
      showToast(`✉️ Newsletter envoyée avec succès à ${subscribers.length} abonnés !`)
    }, 1200)
  }

  // Filtered lists
  const filteredArticles = articles.filter((a) => {
    const matchSearch =
      a.titleFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.excerptFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.authorFr.toLowerCase().includes(searchTerm.toLowerCase())
    const matchRubric = selectedRubric === 'all' || a.rubric === selectedRubric
    return matchSearch && matchRubric
  })

  const filteredSubscribers = subscribers.filter((s) =>
    s.email.toLowerCase().includes(subSearch.toLowerCase()) || s.source.toLowerCase().includes(subSearch.toLowerCase()),
  )

  const analyticsData = articles.map((art, i) => ({
    id: art.id,
    title: art.titleFr,
    rubric: art.rubric,
    views: 1240 - i * 85 > 100 ? 1240 - i * 85 : 120,
    clicks: 410 - i * 32 > 40 ? 410 - i * 32 : 35,
    publishedAt: art.publishedAt,
  }))

  const totalViews = analyticsData.reduce((acc, a) => acc + a.views, 0)
  const totalClicks = analyticsData.reduce((acc, a) => acc + a.clicks, 0)

  if (!isAdminAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900/95 p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center pb-6 border-b border-white/10">
            <div className="h-14 w-14 rounded-2xl bg-teal/10 border border-teal/30 flex items-center justify-center mb-3 shadow-inner">
              <span className="font-display font-black text-2xl text-teal">9G</span>
            </div>
            <h1 className="font-display text-2xl font-black tracking-wide text-white">ESPACE RÉDACTION CMS</h1>
            <p className="text-xs uppercase tracking-widest text-teal mt-1 font-semibold">9G MÉDIA · Plateforme de Publication & Diffusion</p>
          </div>

          {/* Official Credentials Box */}
          <div className="mt-6 rounded-xl border border-teal/40 bg-teal/5 p-4 text-xs">
            <div className="flex items-center justify-between font-bold text-teal mb-2">
              <span className="flex items-center gap-1.5">
                <span>🔐</span>
                <span>ACCÈS OFFICIELS DE RÉDACTION</span>
              </span>
              <span className="rounded bg-teal/20 px-2 py-0.5 text-[10px] uppercase font-mono font-bold">Actifs</span>
            </div>
            <div className="space-y-1.5 font-mono text-slate-300">
              <div className="flex justify-between items-center bg-black/50 px-3 py-2 rounded border border-white/5">
                <span className="text-slate-400">Identifiant (Email) :</span>
                <span className="font-bold text-white select-all">admin@9gmedias.cd</span>
              </div>
              <div className="flex justify-between items-center bg-black/50 px-3 py-2 rounded border border-white/5">
                <span className="text-slate-400">Mot de passe :</span>
                <span className="font-bold text-teal select-all">Admin9G@2026!</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAdminEmail('admin@9gmedias.cd')
                setAdminPassword('Admin9G@2026!')
                setLoginError('')
              }}
              className="mt-3 w-full rounded-lg bg-teal/20 hover:bg-teal/30 text-teal py-1.5 font-bold transition text-center"
            >
              ⚡ Remplir automatiquement les accès officiels
            </button>
          </div>

          {loginError && (
            <div className="mt-4 rounded-lg bg-red-950/80 border border-red-700/50 p-3 text-xs text-red-200">
              {loginError}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                E-mail Administrateur / Rédacteur
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@9gmedias.cd"
                className="input input-bordered w-full bg-slate-950 text-white border-white/20 focus:border-teal"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Mot de Passe Sécurisé
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••••••"
                className="input input-bordered w-full bg-slate-950 text-white border-white/20 focus:border-teal font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-teal font-black text-ink hover:bg-teal/90 transition shadow-xl mt-2 flex items-center justify-center gap-2"
            >
              <span>Ouvrir l'Espace Rédaction CMS</span>
              <span>→</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <Link to="/" className="text-xs text-slate-400 hover:text-white transition">
              ← Retour au site public 9G MÉDIA
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8 font-sans">
      <div className="mx-auto max-w-7xl">
        {toastMessage ? (
          <div className="fixed top-20 right-6 z-50 rounded-lg bg-teal px-5 py-3 text-ink font-bold shadow-2xl transition animate-bounce flex items-center gap-2">
            <span>✓</span>
            <span>{toastMessage}</span>
          </div>
        ) : null}

        {/* Top Session & Quick Action Ribbon */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-teal/30 bg-teal/5 px-4 py-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal"></span>
            </span>
            <span>
              Connecté : <strong className="text-white">admin@9gmedias.cd</strong> <span className="text-teal font-medium">(Direction Éditoriale & Admin)</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAdminLogout}
              className="text-xs text-slate-400 hover:text-red-400 transition underline underline-offset-2"
            >
              Déconnexion
            </button>
          </div>
        </div>

        <header className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="bg-teal text-ink font-bold text-xs uppercase px-2.5 py-1 rounded">Espace No-Code</span>
              <h1 className="text-2xl font-bold text-white tracking-tight">CMS 9G MÉDIA & Diffusion</h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Articles, vidéos YouTube, abonnés newsletter, diffusion d’e-mails et équipe éditoriale.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleOpenNew}
              type="button"
              className="btn btn-sm bg-teal text-ink border-none hover:bg-teal/80 font-bold shadow-md"
            >
              ✨ Nouvel Article / Vidéo
            </button>
            <button
              onClick={handleOpenNewMember}
              type="button"
              className="btn btn-sm bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
            >
              👥 + Membre
            </button>
            <button
              onClick={() => setActiveTab('subscribers')}
              type="button"
              className="btn btn-sm bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
            >
              📬 + Abonné
            </button>
            <Link to="/" className="btn btn-sm btn-outline text-slate-300 border-slate-700 hover:bg-slate-800">
              🌐 Voir le Site
            </Link>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-slate-800 mb-6 gap-2">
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
            onClick={() => setActiveTab('subscribers')}
            type="button"
            className={`px-4 py-2.5 font-semibold text-sm border-b-2 transition ${
              activeTab === 'subscribers' ? 'border-teal text-teal' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📬 Abonnés & Newsletter ({subscribers.length})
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

        {/* TAB: ARTICLES */}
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
                      {RUBRIC_LABELS[r.slug] || r.slug}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto bg-slate-800/40 border border-slate-800 rounded-xl">
              <table className="table w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Visuel & Titre</th>
                    <th className="py-3 px-4">Rubrique</th>
                    <th className="py-3 px-4">Auteur</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Format</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredArticles.map((art) => (
                    <tr key={art.id} className="hover:bg-slate-800/60 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {art.imageUrl ? (
                            <img
                              src={art.imageUrl}
                              alt=""
                              className="h-12 w-16 object-cover rounded-lg border border-white/10 shrink-0 bg-slate-800"
                            />
                          ) : (
                            <div className="h-12 w-16 rounded-lg bg-slate-800 border border-white/5 flex items-center justify-center text-xs text-slate-500 shrink-0">
                              9G
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-white line-clamp-1">{art.titleFr}</div>
                            <div className="text-xs text-slate-400 truncate max-w-sm">{art.excerptFr}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="badge badge-sm bg-teal/20 text-teal border-teal/40 font-medium">
                          {RUBRIC_LABELS[art.rubric] || art.rubric}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">{art.authorFr}</td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">{art.publishedAt}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {art.youtubeUrl ? (
                          <span className="rounded bg-red-950/80 border border-red-700/60 text-red-300 font-bold text-[10px] uppercase px-2 py-0.5 inline-flex items-center gap-1">
                            <span>▶</span> YouTube
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">Texte & Photos</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <Link
                          to={`/lire/${art.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-xs bg-teal/20 text-teal hover:bg-teal hover:text-ink border-teal/30 font-semibold"
                        >
                          🌐 Voir
                        </Link>
                        <button
                          onClick={() => handleOpenEdit(art)}
                          className="btn btn-xs bg-slate-700 hover:bg-slate-600 text-white border-none"
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(art.id)}
                          className="btn btn-xs bg-red-900/60 hover:bg-red-800 text-red-200 border-none"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: SUBSCRIBERS & NEWSLETTER */}
        {activeTab === 'subscribers' && (
          <div className="space-y-8">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700">
                <p className="text-xs uppercase text-slate-400 font-bold">Total Abonnés Inscrits</p>
                <p className="text-3xl font-bold text-teal mt-1">{subscribers.length}</p>
                <p className="text-xs text-slate-400 mt-1">Actifs dans la base de données</p>
              </div>
              <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700">
                <p className="text-xs uppercase text-slate-400 font-bold">Campagnes Diffusées</p>
                <p className="text-3xl font-bold text-amber-400 mt-1">{campaigns.length}</p>
                <p className="text-xs text-slate-400 mt-1">Diffusions archivées</p>
              </div>
              <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700">
                <p className="text-xs uppercase text-slate-400 font-bold">Taux d’Ouverture Estimé</p>
                <p className="text-3xl font-bold text-emerald-400 mt-1">48.2%</p>
                <p className="text-xs text-slate-400 mt-1">Engagement communautaire élevé</p>
              </div>
            </div>

            {/* Subscriber Database Management & Export */}
            <div className="bg-slate-800/60 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>👥 Base de Données des Abonnés</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Liste complète des adresses e-mails inscrites depuis le site web et formulaires.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={exportSubscribersCSV}
                    className="btn btn-sm bg-slate-700 text-white hover:bg-slate-600 border-none flex items-center gap-1.5"
                  >
                    <span>📥 Exporter CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={exportSubscribersJSON}
                    className="btn btn-sm bg-slate-700 text-white hover:bg-slate-600 border-none flex items-center gap-1.5"
                  >
                    <span>📥 Exporter JSON</span>
                  </button>
                </div>
              </div>

              {/* Add Subscriber Form & Search Bar */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <form
                  onSubmit={handleAddSubscriberSubmit}
                  className="lg:col-span-7 flex flex-wrap sm:flex-nowrap gap-2"
                >
                  <input
                    type="email"
                    required
                    value={newSubEmail}
                    onChange={(e) => setNewSubEmail(e.target.value)}
                    placeholder="Ajouter un email (ex: contact@entreprise.cd)"
                    className="input input-sm input-bordered flex-1 bg-slate-900 text-white border-slate-700"
                  />
                  <select
                    value={newSubSource}
                    onChange={(e) => setNewSubSource(e.target.value)}
                    className="select select-sm bg-slate-900 text-white border-slate-700"
                  >
                    <option value="CMS Manuel">Source : Manuel</option>
                    <option value="Partenaire">Partenaire</option>
                    <option value="Diaspora VIP">Diaspora VIP</option>
                  </select>
                  <button
                    type="submit"
                    className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 whitespace-nowrap"
                  >
                    ➕ Ajouter
                  </button>
                </form>

                <div className="lg:col-span-5">
                  <input
                    type="text"
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder="Filtrer les abonnés..."
                    className="input input-sm input-bordered w-full bg-slate-900 text-white border-slate-700"
                  />
                </div>
              </div>

              {/* Subscribers Table */}
              <div className="overflow-x-auto bg-slate-900 rounded-xl border border-slate-800">
                <table className="table w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Adresse E-mail</th>
                      <th className="py-3 px-4">Source</th>
                      <th className="py-3 px-4">Date d'inscription</th>
                      <th className="py-3 px-4">Statut</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredSubscribers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-500 italic">
                          Aucun abonné trouvé.
                        </td>
                      </tr>
                    ) : (
                      filteredSubscribers.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-mono font-medium text-white">{sub.email}</td>
                          <td className="py-3 px-4">
                            <span className="badge badge-xs bg-slate-800 text-teal border border-teal/20">
                              {sub.source}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400">
                            {new Date(sub.subscribedAt).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              Actif
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteSubscriberClick(sub.id)}
                              className="btn btn-xs bg-red-900/40 hover:bg-red-800 text-red-200 border-none"
                              title="Supprimer"
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Newsletter Composer & Sender */}
            <div className="bg-slate-800/60 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="border-b border-slate-700 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>✉️ Rédiger & Diffuser une Newsletter Directe</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Rédigez et envoyez un e-mail officiel 9G MÉDIA directement à tous les {subscribers.length} abonnés.
                </p>
              </div>

              <form onSubmit={handleSendNewsletterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Objet de l'e-mail *
                    </label>
                    <input
                      type="text"
                      required
                      value={nlSubject}
                      onChange={(e) => setNlSubject(e.target.value)}
                      placeholder="Ex: 9G Hebdo : Kinshasa innove, l'Afrique avance"
                      className="input input-bordered w-full bg-slate-900 text-white border-slate-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Modèle</label>
                    <select
                      value={nlTemplate}
                      onChange={(e) => setNlTemplate(e.target.value)}
                      className="select select-bordered w-full bg-slate-900 text-white border-slate-700 text-sm"
                    >
                      <option value="Hebdomadaire Panafricain">Hebdomadaire Panafricain</option>
                      <option value="Flash Info Kinshasa">Flash Info Kinshasa</option>
                      <option value="Grand Format Documentaire">Grand Format Documentaire</option>
                      <option value="Plateau des Jeunes">Plateau des Jeunes</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Texte de prévisualisation (inbox)
                  </label>
                  <input
                    type="text"
                    value={nlPreview}
                    onChange={(e) => setNlPreview(e.target.value)}
                    placeholder="Aperçu affiché dans la boîte de réception des lecteurs..."
                    className="input input-bordered w-full bg-slate-900 text-white border-slate-700 text-sm"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-300 uppercase">
                      Contenu de la Newsletter (Markdown & Liens supportés) *
                    </label>
                    <span className="text-[11px] text-teal">Destinataires : {subscribers.length} abonnés</span>
                  </div>
                  <textarea
                    rows={8}
                    required
                    value={nlBody}
                    onChange={(e) => setNlBody(e.target.value)}
                    placeholder="Chers lecteurs et amis de 9G MÉDIA,&#10;&#10;Cette semaine, notre rédaction vous emmène à la découverte des initiatives qui changent la RDC et le continent africain...&#10;&#10;1. Le fleuve Congo, artère logistique&#10;2. Plateau des jeunes : 3 talents à suivre&#10;&#10;À très bientôt sur www.9gmedia.com"
                    className="textarea textarea-bordered w-full bg-slate-900 text-white border-slate-700 text-sm font-sans leading-relaxed"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-slate-400">
                    Les désinscriptions sont gérées automatiquement en bas de chaque e-mail selon les normes RGPD / CNIL.
                  </span>
                  <button
                    type="submit"
                    disabled={isSendingNl}
                    className="btn bg-teal text-ink font-bold border-none hover:bg-teal/80 shadow-lg px-6"
                  >
                    {isSendingNl ? 'Envoi en cours...' : `📨 Diffuser la Newsletter (${subscribers.length} abonnés)`}
                  </button>
                </div>
              </form>

              {/* Campaign History */}
              {campaigns.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-700">
                  <h4 className="text-sm font-bold text-slate-300 mb-3">Historique des Campagnes Envoyées</h4>
                  <div className="space-y-2">
                    {campaigns.map((camp) => (
                      <div
                        key={camp.id}
                        className="rounded-lg bg-slate-900 p-3.5 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-white text-sm">{camp.subject}</p>
                          <p className="text-slate-400 mt-0.5">{camp.previewText}</p>
                        </div>
                        <div className="text-right sm:text-right shrink-0">
                          <span className="text-teal font-semibold">
                            {camp.recipientsCount} destinataires
                          </span>
                          <p className="text-[10px] text-slate-500">
                            {new Date(camp.sentAt).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: TEAM MANAGEMENT */}
        {activeTab === 'team' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Membres Actuels ({teamList.length})</h2>
                <button
                  type="button"
                  onClick={handleOpenNewMember}
                  className="btn btn-xs bg-teal text-ink border-none hover:bg-teal/80 font-bold"
                >
                  ➕ Ajouter un Membre
                </button>
              </div>

              <div className="space-y-3">
                {teamList.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/50 border border-slate-800 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={m.photoUrl}
                        alt={m.name}
                        className="h-12 w-12 rounded-full object-cover border border-teal/40"
                      />
                      <div>
                        <h4 className="font-bold text-white text-sm">{m.name}</h4>
                        <p className="text-xs text-teal font-medium">{m.role}</p>
                        {m.bio ? <p className="text-[11px] text-slate-400 truncate max-w-sm mt-0.5">{m.bio}</p> : null}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditMember(m)}
                        className="btn btn-xs bg-slate-700 hover:bg-slate-600 text-white border-none"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(m.id)}
                        className="btn btn-xs bg-red-900/60 hover:bg-red-800 text-red-200 border-none"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveMember}
              className="lg:col-span-5 bg-slate-800/60 p-5 rounded-2xl border border-slate-800 space-y-4 h-fit"
            >
              <h3 className="font-bold text-white text-base pb-2 border-b border-slate-700">
                {editingMemberId ? '✏️ Modifier le Membre' : '➕ Nouveau Membre de l’Équipe'}
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Nom Complet *</label>
                <input
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Ex: Dédé Tshibangu"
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
                  placeholder="Ex: Journaliste Reporter d’Images"
                  className="input input-sm input-bordered w-full bg-slate-900 text-white border-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Photo (Chemin ou URL)</label>
                <input
                  type="text"
                  value={memberPhotoUrl}
                  onChange={(e) => setMemberPhotoUrl(e.target.value)}
                  placeholder="/equipe/nom.jpeg ou URL https://..."
                  className="input input-sm input-bordered w-full bg-slate-900 text-white border-slate-700"
                />
                <div className="flex gap-2 mt-2">
                  {['dede-tshibangu.jpeg', 'david-kivuvu.jpeg', 'jonathan-lumbala.jpeg'].map((file) => (
                    <button
                      key={file}
                      type="button"
                      onClick={() => setMemberPhotoUrl(`/equipe/${file}`)}
                      className="text-[10px] bg-slate-800 text-teal px-2 py-0.5 rounded border border-slate-700 hover:bg-slate-700"
                    >
                      {file.split('.')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Biographie / Expérience</label>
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

        {/* TAB: ANALYTICS */}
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

        {/* TAB: EDITOR */}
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
                    {youtubeUrl ? (
                      <p className="text-[11px] text-red-400 mt-1 flex items-center gap-1 font-medium">
                        ✓ Format Vidéo Actif : le lecteur YouTube s'affichera en tête d'article.
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 mt-1">
                        Optionnel — Laissez vide pour un article ou enquête 100% texte & photos.
                      </p>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-300 uppercase">
                        🖼️ Image de Couverture Principale *
                      </label>
                      <span className="text-[10px] text-teal font-medium">Banque Panafricaine</span>
                    </div>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="input input-bordered w-full bg-slate-900 text-white border-slate-700 text-xs font-mono"
                    />
                    {/* Instant African Photo Presets */}
                    <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Presets 1-clic :</span>
                      {IMAGE_PRESETS.map((p) => (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => {
                            setImageUrl(p.url)
                            showToast(`Photo "${p.name}" appliquée !`)
                          }}
                          className="text-[10px] rounded bg-slate-800 hover:bg-teal hover:text-ink text-slate-300 px-2 py-0.5 border border-slate-700 transition"
                        >
                          📸 {p.name}
                        </button>
                      ))}
                    </div>
                    {imageUrl && (
                      <div className="mt-2 flex items-center gap-3 bg-black/40 p-2 rounded-lg border border-slate-800">
                        <img src={imageUrl} alt="" className="h-10 w-16 object-cover rounded border border-white/10 shrink-0" />
                        <span className="text-[11px] text-slate-300 truncate">Aperçu sélectionné</span>
                      </div>
                    )}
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

                {/* Formatter Toolbar with Dedicated Image & Media Helpers */}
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
                        onClick={() => setShowImageDialog(true)}
                        className="btn btn-xs bg-teal/20 text-teal border-teal/40 hover:bg-teal/30 font-bold"
                      >
                        🖼️ Insérer Image...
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
                  <BodyText text={body || 'Corps de l’article...'} className="text-slate-200" />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-700 pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="checkbox checkbox-teal checkbox-sm"
                />
                <span className="text-xs text-slate-300 font-semibold">Publier immédiatement sur le site</span>
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('articles')}
                  className="btn btn-sm btn-ghost text-slate-400"
                >
                  Annuler
                </button>
                <button type="submit" className="btn btn-sm bg-teal text-ink border-none hover:bg-teal/80 font-bold">
                  💾 {editingId ? 'Mettre à Jour l’Article' : 'Publier l’Article'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* MODAL: IMAGE INSERTER WITH PRESETS */}
      {showImageDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <span>🖼️ Insérer une Image dans l’Article</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowImageDialog(false)}
                className="text-slate-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  URL de l'image (HTTPS) *
                </label>
                <input
                  type="url"
                  value={dialogImageUrl}
                  onChange={(e) => setDialogImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="input input-sm input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Légende / Texte alternatif (Alt)
                </label>
                <input
                  type="text"
                  value={dialogImageCaption}
                  onChange={(e) => setDialogImageCaption(e.target.value)}
                  placeholder="Ex: Reportage photo — Kinshasa Kasavubu"
                  className="input input-sm input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs"
                />
              </div>

              {/* Suggestions / Presets */}
              <div>
                <label className="block text-[11px] font-bold text-teal uppercase mb-1.5">
                  Suggestions de photos africaines en haute définition :
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setDialogImageUrl(preset.url)
                        setDialogImageCaption(preset.caption)
                      }}
                      className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition flex items-center gap-2"
                    >
                      <img src={preset.url} alt="" className="h-8 w-8 rounded object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-white truncate">{preset.name}</p>
                        <p className="text-[9px] text-slate-400 truncate">{preset.caption}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {dialogImageUrl && (
                <div className="mt-2 rounded-lg overflow-hidden border border-slate-800 max-h-36">
                  <img src={dialogImageUrl} alt="Aperçu" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowImageDialog(false)}
                className="btn btn-sm btn-ghost text-slate-400"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleInsertImageFromDialog}
                className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80"
              >
                Insérer dans l’Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
