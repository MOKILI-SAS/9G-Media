import React, { useState, useEffect, useRef } from 'react'
import { EDITORIAL_PHOTOS } from '../../shared/config/media'

export interface MediaItem {
  id: string
  title: string
  url: string
  category: 'editorial' | 'kinshasa' | 'culture' | 'tourism' | 'portraits' | 'team' | 'uploads'
  caption?: string
  source?: 'library' | 'upload' | 'url'
}

const DEFAULT_LIBRARY_ITEMS: MediaItem[] = [
  // Équipe & Rédaction
  {
    id: 'team-dede',
    title: 'Dédé Tshibangu — Rédacteur en chef & Présentateur',
    url: '/equipe/dede-tshibangu.jpeg',
    category: 'team',
    caption: 'Dédé Tshibangu, Rédacteur en chef 9G MÉDIA',
    source: 'library',
  },
  {
    id: 'team-monyanyo',
    title: 'Monyanyo Mabwa — Directeur Technique & Dev Web',
    url: '/equipe/monyanyo-mabwa.jpeg',
    category: 'team',
    caption: 'Monyanyo Mabwa, Développeur Web 9G MÉDIA',
    source: 'library',
  },
  {
    id: 'team-dharima',
    title: 'Dharima Isaiah — Designer, Graphiste & Photographe',
    url: '/equipe/dharima-isaiah.jpeg',
    category: 'team',
    caption: 'Dharima Isaiah, Direction Artistique & Graphisme',
    source: 'library',
  },
  {
    id: 'team-leonardo',
    title: 'Leonardo Mbuyamba — Réalisateur & Graphiste',
    url: '/equipe/leonardo-mbuyamba.jpeg',
    category: 'team',
    caption: 'Leonardo Mbuyamba, Réalisation & Image',
    source: 'library',
  },
  {
    id: 'team-guylain',
    title: 'Guylain Muanda — Opérateur de prise de vue',
    url: '/equipe/guylain-muanda.jpeg',
    category: 'team',
    caption: 'Guylain Muanda, Cadrage & Prise de vue',
    source: 'library',
  },
  {
    id: 'team-wilson',
    title: 'Wilson Madaumba — Community Manager',
    url: '/equipe/wilson-madaumba.jpeg',
    category: 'team',
    caption: 'Wilson Madaumba, Stratégie Réseaux Sociaux',
    source: 'library',
  },

  // Éditorial & Journalisme
  {
    id: 'edit-info',
    title: 'Régie Rédactionnelle & Journalisme',
    url: EDITORIAL_PHOTOS.info,
    category: 'editorial',
    caption: 'Rédaction en chef 9G MÉDIA — Suivi continu de l’actualité panafricaine',
    source: 'library',
  },
  {
    id: 'edit-camera',
    title: 'Opérateur de Prise de Vue & Caméra Terrain',
    url: EDITORIAL_PHOTOS.camera,
    category: 'editorial',
    caption: 'Guylain Muanda, captation terrain et reportages 9G MÉDIA',
    source: 'library',
  },
  {
    id: 'edit-studio',
    title: 'Plateau Studio 9G MÉDIA',
    url: EDITORIAL_PHOTOS.studio,
    category: 'editorial',
    caption: 'Enregistrement en direct des débats et émissions phares',
    source: 'library',
  },

  // Kinshasa & Urbain
  {
    id: 'kin-city',
    title: 'Kinshasa en mouvement — Boulevard & Vie urbaine',
    url: EDITORIAL_PHOTOS.city,
    category: 'kinshasa',
    caption: 'Kinshasa, carrefour vibrant d’initiatives et d’énergie',
    source: 'library',
  },
  {
    id: 'kin-market',
    title: 'Créativité & Économie kimbanguiste',
    url: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1400&q=80',
    category: 'kinshasa',
    caption: 'La dynamique populaire et économique au cœur de la capitale',
    source: 'library',
  },

  // Culture & Arts
  {
    id: 'cult-dance',
    title: 'Fête Culturelle & Danses Traditionnelles',
    url: EDITORIAL_PHOTOS.culture,
    category: 'culture',
    caption: 'Célébration des patrimoines vivants du bassin du Congo',
    source: 'library',
  },
  {
    id: 'cult-art',
    title: 'Masques & Art Contemporain Africain',
    url: EDITORIAL_PHOTOS.art,
    category: 'culture',
    caption: 'Expression artistique et avant-garde culturelle panafricaine',
    source: 'library',
  },
  {
    id: 'cult-textile',
    title: 'Textiles Africains & Artisanat',
    url: EDITORIAL_PHOTOS.sand,
    category: 'culture',
    caption: 'Tissage et savoir-faire séculaires sublimés par la mode contemporaine',
    source: 'library',
  },
  {
    id: 'cult-music',
    title: 'Rumba Congolaise & Musique Live',
    url: EDITORIAL_PHOTOS.music,
    category: 'culture',
    caption: 'La Rumba congolaise, patrimoine immatériel universel',
    source: 'library',
  },

  // Tourisme & Nature
  {
    id: 'tour-river',
    title: 'Le Fleuve Congo au Crépuscule',
    url: EDITORIAL_PHOTOS.river,
    category: 'tourism',
    caption: 'Le fleuve Congo, artère vitale et majestueuse du continent',
    source: 'library',
  },
  {
    id: 'tour-savannah',
    title: 'Grands Espaces & Biodiversité d’Afrique',
    url: EDITORIAL_PHOTOS.tourism,
    category: 'tourism',
    caption: 'Préservation des écosystèmes et tourisme vert en Afrique centrale',
    source: 'library',
  },

  // Portraits & Jeunesse
  {
    id: 'port-youth',
    title: 'Jeune Entrepreneur & Créateur Africain',
    url: EDITORIAL_PHOTOS.youth,
    category: 'portraits',
    caption: 'Nouvelle génération : bâtisseurs d’entreprises et créateurs de solutions',
    source: 'library',
  },
  {
    id: 'port-leader',
    title: 'Femme Leader & Voix Engagée',
    url: EDITORIAL_PHOTOS.portrait,
    category: 'portraits',
    caption: 'Leadership féminin et transformation des institutions africaines',
    source: 'library',
  },
  {
    id: 'port-comm',
    title: 'Solidarité & Diaspora Panafricaine',
    url: EDITORIAL_PHOTOS.community,
    category: 'portraits',
    caption: 'Un réseau global interconnecté d’experts, créateurs et citoyens',
    source: 'library',
  },
]

const CATEGORIES = [
  { id: 'all', label: 'Toutes les Photos' },
  { id: 'editorial', label: '📰 Rédaction & Studio' },
  { id: 'kinshasa', label: '🌆 Kinshasa & Ville' },
  { id: 'culture', label: '🎨 Culture & Arts' },
  { id: 'tourism', label: '🌿 Fleuve & Tourisme' },
  { id: 'portraits', label: '👤 Portraits & Jeunesse' },
  { id: 'team', label: '👥 Photos d’Équipe' },
  { id: 'uploads', label: '💾 Mes Imports' },
]

interface MediaManagerModalProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (media: { url: string; title: string; caption?: string }) => void
  currentUrl?: string
  targetMode?: 'cover' | 'article_body' | 'team_photo' | 'general'
}

export function MediaManagerModal({
  isOpen,
  onClose,
  onSelect,
  currentUrl = '',
  targetMode = 'cover',
}: MediaManagerModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'library' | 'upload' | 'url'>('library')
  
  // Custom uploaded items stored in localStorage
  const [customItems, setCustomItems] = useState<MediaItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('9g_cms_custom_media')
        if (saved) return JSON.parse(saved)
      } catch {
        // fallback
      }
    }
    return []
  })

  // Selected media state
  const [selectedUrl, setSelectedUrl] = useState<string>(currentUrl)
  const [selectedTitle, setSelectedTitle] = useState<string>('')
  const [selectedCaption, setSelectedCaption] = useState<string>('')

  // External URL input state
  const [externalUrl, setExternalUrl] = useState<string>('')
  const [externalTitle, setExternalTitle] = useState<string>('')
  const [externalCaption, setExternalCaption] = useState<string>('')

  // File upload state
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setSelectedUrl(currentUrl)
      // Find matching title/caption if present in library
      const matched = [...DEFAULT_LIBRARY_ITEMS, ...customItems].find((item) => item.url === currentUrl)
      if (matched) {
        setSelectedTitle(matched.title)
        setSelectedCaption(matched.caption || '')
      }
    }
  }, [isOpen, currentUrl, customItems])

  if (!isOpen) return null

  // Combined list of items
  const allItems: MediaItem[] = [...customItems, ...DEFAULT_LIBRARY_ITEMS]

  // Filter items
  const filteredItems = allItems.filter((item) => {
    const matchesCategory =
      selectedCategory === 'all'
        ? true
        : selectedCategory === 'uploads'
        ? item.category === 'uploads' || item.source === 'upload'
        : item.category === selectedCategory

    const matchesSearch =
      searchQuery.trim() === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.caption && item.caption.toLowerCase().includes(searchQuery.toLowerCase()))

    return matchesCategory && matchesSearch
  })

  const handleSelectMedia = (item: MediaItem) => {
    setSelectedUrl(item.url)
    setSelectedTitle(item.title)
    setSelectedCaption(item.caption || '')
  }

  // Instant selection and close without second step
  const handleInstantSelect = (item: MediaItem) => {
    onSelect({
      url: item.url,
      title: item.title || 'Image 9G MÉDIA',
      caption: item.caption,
    })
    onClose()
  }

  const handleConfirmSelection = () => {
    if (!selectedUrl) return
    onSelect({
      url: selectedUrl,
      title: selectedTitle || 'Image 9G MÉDIA',
      caption: selectedCaption,
    })
    onClose()
  }

  // Handle local file selection and convert to high-res data URL, then optionally auto-select
  const handleFileUpload = (file: File, autoSelect = false) => {
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image valide (JPEG, PNG, WEBP, SVG).')
      return
    }

    setIsUploading(true)
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      const newItem: MediaItem = {
        id: `upload-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, ''),
        url: dataUrl,
        category: 'uploads',
        caption: `Importé localement (${file.name})`,
        source: 'upload',
      }

      const updated = [newItem, ...customItems]
      setCustomItems(updated)
      try {
        localStorage.setItem('9g_cms_custom_media', JSON.stringify(updated.slice(0, 30)))
      } catch {
        // quota safety
      }

      setSelectedUrl(dataUrl)
      setSelectedTitle(newItem.title)
      setSelectedCaption(newItem.caption || '')
      setIsUploading(false)

      if (autoSelect) {
        onSelect({
          url: dataUrl,
          title: newItem.title,
          caption: newItem.caption,
        })
        onClose()
        return
      }

      setActiveTab('library')
      setSelectedCategory('uploads')
    }
    reader.onerror = () => {
      setIsUploading(false)
      alert("Erreur lors de la lecture du fichier de l'image.")
    }
    reader.readAsDataURL(file)
  }

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const handleApplyExternalUrl = (e: React.FormEvent) => {
    e.preventDefault()
    if (!externalUrl.trim()) return

    const newItem: MediaItem = {
      id: `ext-${Date.now()}`,
      title: externalTitle.trim() || 'Image Web Externe',
      url: externalUrl.trim(),
      category: 'uploads',
      caption: externalCaption.trim() || undefined,
      source: 'url',
    }

    const updated = [newItem, ...customItems]
    setCustomItems(updated)
    try {
      localStorage.setItem('9g_cms_custom_media', JSON.stringify(updated.slice(0, 30)))
    } catch {
      // quota
    }

    setSelectedUrl(newItem.url)
    setSelectedTitle(newItem.title)
    setSelectedCaption(newItem.caption || '')
    setActiveTab('library')
    setSelectedCategory('uploads')
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-md">
      <div className="relative flex flex-col h-full max-h-[92vh] w-full max-w-6xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-teal/10 border border-teal/30 flex items-center justify-center text-teal font-black text-lg">
              📁
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Gestionnaire de Médias & Photothèque</span>
                <span className="text-[11px] font-mono rounded bg-teal/20 text-teal px-2 py-0.5 uppercase">
                  {targetMode === 'cover'
                    ? 'Couverture d’article'
                    : targetMode === 'article_body'
                    ? 'Insertion dans l’article'
                    : targetMode === 'team_photo'
                    ? 'Photo de l’équipe'
                    : 'Sélection Média'}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Banque d’images panafricaines, portraits d’équipe et import direct depuis votre appareil.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition text-lg"
          >
            ✕
          </button>
        </div>

        {/* Source Tabs & Search Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-6 py-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'library'
                  ? 'bg-teal text-ink shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>📚 Photothèque ({allItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'upload'
                  ? 'bg-teal text-ink shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>⬆️ Importer un Fichier</span>
            </button>

            {/* Direct 1-Click Upload from Device */}
            <label className="rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 bg-teal/20 text-teal border border-teal/40 hover:bg-teal hover:text-ink cursor-pointer">
              <span>⚡ Parcourir l'ordinateur</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0], true)
                  }
                }}
              />
            </label>

            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'url'
                  ? 'bg-teal text-ink shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>🔗 Lien Externe (URL)</span>
            </button>
          </div>

          {activeTab === 'library' && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une photo, un lieu, un sujet..."
                className="input input-xs input-bordered w-full sm:w-64 bg-slate-950 text-white border-slate-700"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </div>

        {/* Categories Bar (when in library) */}
        {activeTab === 'library' && (
          <div className="flex items-center gap-1.5 overflow-x-auto px-6 py-2.5 border-b border-slate-800 bg-slate-950/40 text-xs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-3 py-1 font-medium whitespace-nowrap transition ${
                  selectedCategory === cat.id
                    ? 'bg-teal/20 text-teal border border-teal/40 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: LIBRARY GALLERY */}
          {activeTab === 'library' && (
            <div>
              {filteredItems.length === 0 ? (
                <div className="py-16 text-center text-slate-400">
                  <p className="text-3xl mb-2">🔍</p>
                  <p className="font-semibold text-white">Aucune photo trouvée pour cette recherche.</p>
                  <p className="text-xs mt-1">Essayez un autre mot-clé ou importez une photo depuis votre appareil.</p>
                  <button
                    onClick={() => {
                      setSearchQuery('')
                      setSelectedCategory('all')
                    }}
                    className="mt-4 btn btn-xs btn-outline text-teal border-teal/40"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                  {filteredItems.map((item) => {
                    const isSelected = selectedUrl === item.url
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelectMedia(item)}
                        onDoubleClick={() => handleInstantSelect(item)}
                        className={`group relative rounded-xl overflow-hidden border cursor-pointer transition flex flex-col bg-slate-950 ${
                          isSelected
                            ? 'border-teal ring-2 ring-teal shadow-lg shadow-teal/10 scale-[1.02]'
                            : 'border-slate-800 hover:border-teal/60 hover:scale-[1.01]'
                        }`}
                      >
                        {/* Image aspect ratio container */}
                        <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                          <img
                            src={item.url}
                            alt={item.title}
                            className="h-full w-full object-cover transition group-hover:scale-105 duration-300"
                            loading="lazy"
                          />
                          {/* Hover Overlay with 1-Click Select Button */}
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center p-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleInstantSelect(item)
                              }}
                              className="rounded-lg bg-teal text-ink px-3 py-1.5 text-xs font-black shadow-xl hover:bg-teal-light transition transform hover:scale-105"
                            >
                              ⚡ Choisir directement
                            </button>
                          </div>

                          {isSelected && (
                            <div className="absolute top-2 right-2 rounded-full bg-teal text-ink h-6 w-6 flex items-center justify-center font-bold text-xs shadow-md">
                              ✓
                            </div>
                          )}
                          {item.source === 'upload' && (
                            <div className="absolute bottom-2 left-2 rounded bg-black/70 backdrop-blur-sm text-[9px] font-mono text-teal px-1.5 py-0.5">
                              Local
                            </div>
                          )}
                        </div>

                        {/* Caption & Title */}
                        <div className="p-2.5 flex-1 flex flex-col justify-between">
                          <p className="font-semibold text-xs text-white line-clamp-1">{item.title}</p>
                          {item.caption && (
                            <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{item.caption}</p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: UPLOAD FROM DEVICE */}
          {activeTab === 'upload' && (
            <div className="max-w-xl mx-auto py-8">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0])
                  }
                }}
                className="hidden"
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                  dragOver
                    ? 'border-teal bg-teal/10 scale-[1.01]'
                    : 'border-slate-700 bg-slate-950/60 hover:border-teal/50 hover:bg-slate-950'
                }`}
              >
                <div className="h-16 w-16 rounded-2xl bg-teal/10 border border-teal/30 flex items-center justify-center text-3xl">
                  {isUploading ? '⏳' : '📸'}
                </div>
                <div>
                  <p className="font-bold text-white text-base">
                    {isUploading ? 'Traitement de l’image...' : 'Glissez-déposez une photo ici'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    ou cliquez pour parcourir les dossiers de votre ordinateur
                  </p>
                </div>
                <div className="flex gap-2 text-[11px] text-slate-500 font-mono mt-2">
                  <span>PNG</span> · <span>JPEG</span> · <span>WEBP</span> · <span>SVG</span>
                </div>
                <button
                  type="button"
                  className="mt-2 btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80"
                >
                  📁 Parcourir mes fichiers
                </button>
              </div>

              <div className="mt-6 rounded-xl bg-slate-950 p-4 border border-slate-800 text-xs text-slate-400 leading-relaxed">
                💡 <strong className="text-slate-200">Astuce Rédaction :</strong> Les images importées depuis votre appareil sont immédiatement intégrées à votre CMS et restent sauvegardées dans votre bibliothèque personnelle « Mes Imports ».
              </div>
            </div>
          )}

          {/* TAB 3: EXTERNAL URL */}
          {activeTab === 'url' && (
            <form onSubmit={handleApplyExternalUrl} className="max-w-xl mx-auto py-8 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                  Lien HTTPS de l’image *
                </label>
                <input
                  type="url"
                  required
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... ou https://votresite.com/photo.jpg"
                  className="input input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                  Titre / Description de l’image
                </label>
                <input
                  type="text"
                  value={externalTitle}
                  onChange={(e) => setExternalTitle(e.target.value)}
                  placeholder="Ex: Reportage spécial fleuve Congo"
                  className="input input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                  Légende de la photo (Optionnel)
                </label>
                <input
                  type="text"
                  value={externalCaption}
                  onChange={(e) => setExternalCaption(e.target.value)}
                  placeholder="Ex: Kasavubu, Kinshasa — Crédit Photo 9G MÉDIA"
                  className="input input-bordered w-full bg-slate-950 text-white border-slate-700 text-xs"
                />
              </div>

              {externalUrl && (
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center gap-3">
                  <img
                    src={externalUrl}
                    alt="Aperçu"
                    className="h-16 w-24 object-cover rounded-lg border border-white/10"
                    onError={(e) => {
                      ;(e.target as HTMLElement).style.display = 'none'
                    }}
                  />
                  <div className="text-xs text-slate-300">
                    <p className="font-bold text-teal">Aperçu du lien externe validé</p>
                    <p className="text-[11px] text-slate-400 truncate max-w-sm">{externalUrl}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full btn bg-teal text-ink font-bold border-none hover:bg-teal/80"
              >
                Ajouter et Sélectionner cette Photo
              </button>
            </form>
          )}
        </div>

        {/* Bottom Confirmation Bar */}
        <div className="border-t border-slate-800 bg-slate-950 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto overflow-hidden">
            {selectedUrl ? (
              <>
                <img
                  src={selectedUrl}
                  alt=""
                  className="h-12 w-16 object-cover rounded-lg border border-teal/50 shrink-0 bg-slate-800"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate max-w-xs sm:max-w-md">
                    {selectedTitle || 'Photo sélectionnée'}
                  </p>
                  <p className="text-[10px] text-teal truncate font-mono max-w-xs sm:max-w-md">
                    {selectedUrl.startsWith('data:') ? 'Image importée (Fichier local)' : selectedUrl}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 italic">Aucune photo sélectionnée pour le moment.</p>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm btn-ghost text-slate-400 hover:text-white"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={!selectedUrl}
              onClick={handleConfirmSelection}
              className="btn btn-sm bg-teal text-ink font-bold border-none hover:bg-teal/80 disabled:opacity-40 shadow-lg px-5"
            >
              {targetMode === 'cover'
                ? '✓ Définir comme Image de Couverture'
                : targetMode === 'article_body'
                ? '✓ Insérer dans l’Article'
                : targetMode === 'team_photo'
                ? '✓ Définir la Photo du Membre'
                : '✓ Valider la Sélection'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
