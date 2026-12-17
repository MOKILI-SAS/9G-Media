import React, { useState, useEffect, useRef } from 'react'
import { isAxiosError } from 'axios'
import { adminUploadImage, resolveMediaUrl } from '../../shared/lib/api'

export interface MediaItem {
  url: string
  title: string
  caption?: string
}

interface MediaManagerModalProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (media: MediaItem) => void
  currentUrl?: string
  target?: 'cover' | 'article_body' | 'team_photo' | 'general'
  targetMode?: 'cover' | 'article_body' | 'team_photo' | 'general'
}

export function MediaManagerModal({
  isOpen,
  onClose,
  onSelect,
  currentUrl = '',
  target,
  targetMode,
}: MediaManagerModalProps) {
  const [activeMode, setActiveMode] = useState<'upload' | 'url'>('upload')
  const [urlInput, setUrlInput] = useState(currentUrl)
  const [previewUrl, setPreviewUrl] = useState(currentUrl)
  const [titleInput, setTitleInput] = useState('')
  const [captionInput, setCaptionInput] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setUrlInput(currentUrl)
    setPreviewUrl(currentUrl)
    setErrorMsg('')
  }, [currentUrl, isOpen])

  if (!isOpen) return null

  const handleFileProcess = async (file: File) => {
    setErrorMsg('')
    const lowerName = file.name.toLowerCase()
    const validType =
      ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type.toLowerCase()) ||
      /\.(jpe?g|png|webp|gif)$/.test(lowerName)
    if (!validType) {
      setErrorMsg('Format accepté : JPEG, PNG, WEBP ou GIF.')
      return
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg("L'image dépasse la taille maximale de 15 Mo.")
      return
    }

    setIsUploading(true)
    try {
      const uploadedUrl = await adminUploadImage(file)
      setPreviewUrl(uploadedUrl)
      setUrlInput(uploadedUrl)
      if (!titleInput) {
        setTitleInput(file.name.replace(/\.[^/.]+$/, ''))
      }
    } catch (err) {
      if (isAxiosError(err)) {
        const msg = (err.response?.data as { message?: string } | undefined)?.message
        setErrorMsg(msg || "Échec de l'envoi de l'image vers le serveur.")
      } else if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg("Impossible de téléverser ce fichier.")
      }
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0])
    }
  }

  const handleUrlChange = (val: string) => {
    setUrlInput(val)
    setPreviewUrl(val.trim())
    setErrorMsg('')
  }

  const handleConfirm = () => {
    const finalUrl = previewUrl.trim() || urlInput.trim()
    if (!finalUrl) {
      setErrorMsg('Veuillez importer une image ou renseigner une URL valide.')
      return
    }

    onSelect({
      url: finalUrl,
      title: titleInput.trim() || 'Média 9G MÉDIA',
      caption: captionInput.trim() || undefined,
    })
    onClose()
  }

  const effectiveTarget = target || targetMode || 'cover'
  const targetLabel =
    effectiveTarget === 'cover'
      ? 'Image de couverture'
      : effectiveTarget === 'team_photo'
      ? 'Photo du membre'
      : effectiveTarget === 'article_body'
      ? "Image dans l'article"
      : 'Gestionnaire de média'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-800 bg-[#0d1117] p-5 sm:p-6 shadow-2xl text-slate-100 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-white">
              {targetLabel}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Importez directement une image locale ou renseignez un lien web
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Fermer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Mode Selector Tabs (Upload vs URL) */}
        <div className="flex items-center gap-2 pt-4 pb-3 border-b border-slate-800/60">
          <button
            type="button"
            onClick={() => setActiveMode('upload')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeMode === 'upload'
                ? 'bg-teal/15 text-teal border border-teal/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>Fichier local</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('url')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeMode === 'url'
                ? 'bg-teal/15 text-teal border border-teal/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
              <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
            </svg>
            <span>Lien URL / Web</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 shrink-0">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{errorMsg}</span>
            </div>
          )}

          {activeMode === 'upload' ? (
            <div>
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                  isDragging
                    ? 'border-teal bg-teal/10'
                    : 'border-slate-700 hover:border-teal/60 bg-slate-900/40 hover:bg-slate-900/70'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      void handleFileProcess(e.target.files[0])
                    }
                  }}
                />
                <div className="h-11 w-11 rounded-full bg-slate-800 flex items-center justify-center text-teal">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-white">
                    {isUploading ? (
                      'Envoi en cours vers le serveur...'
                    ) : (
                      <>
                        Glissez-déposez votre image ici, ou <span className="text-teal underline">parcourir</span>
                      </>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    PNG, JPG, WebP ou GIF (compression automatique si &gt; 1,2 Mo)
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Adresse URL de l'image ou de la ressource
              </label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal focus:outline-none transition"
              />
              <p className="text-[11px] text-slate-500">
                Vous pouvez coller une URL directe hébergée sur votre serveur ou un CDN.
              </p>
            </div>
          )}

          {/* Live Preview Block */}
          {previewUrl && (
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <span className="text-xs font-semibold text-slate-300 block">
                Aperçu du média
              </span>
              <div className="relative rounded-xl border border-slate-800 bg-black/60 overflow-hidden flex items-center justify-center max-h-56">
                <img
                  src={resolveMediaUrl(previewUrl)}
                  alt="Aperçu"
                  onError={() => setErrorMsg("Impossible de charger l'aperçu de cette image. Vérifiez le lien.")}
                  className="w-full h-auto max-h-52 object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl('')
                    setUrlInput('')
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-red-600 text-white transition text-xs"
                  title="Supprimer"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Optional Caption / Title Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Titre alternatif (Alt text)
              </label>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Description concise"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-teal focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Légende / Crédit photo (Optionnel)
              </label>
              <input
                type="text"
                value={captionInput}
                onChange={(e) => setCaptionInput(e.target.value)}
                placeholder="Crédit photo, agence..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-teal focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!previewUrl && !urlInput}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-teal text-ink font-bold text-xs hover:bg-teal-deep transition shadow-md shadow-teal/15 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Appliquer au contenu</span>
          </button>
        </div>
      </div>
    </div>
  )
}
