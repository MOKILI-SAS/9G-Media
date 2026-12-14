import { useState } from 'react'
import { isAxiosError } from 'axios'
import { loginReader, registerReader } from '../../shared/lib/api'
import { setCurrentUserSession, type UserProfile } from '../../shared/lib/community'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: (user: UserProfile) => void
  title?: string
  subtitle?: string
}

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  title = 'Rejoignez la communauté 9G MÉDIA',
  subtitle = 'Créez un compte ou connectez-vous pour commenter les articles, échanger avec la rédaction et participer aux débats.',
}: AuthModalProps) {
  const [tab, setTab] = useState<'register' | 'login'>('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Veuillez entrer une adresse e-mail valide.')
      return
    }

    if (tab === 'register' && name.trim().length < 2) {
      setError('Veuillez renseigner votre nom ou pseudonyme (min. 2 caractères).')
      return
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }

    setLoading(true)
    try {
      const res =
        tab === 'register'
          ? await registerReader(name.trim(), cleanEmail, password)
          : await loginReader(cleanEmail, password)

      const profile: UserProfile = {
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        avatar: res.user.avatar,
        role: 'reader',
        createdAt: res.user.createdAt,
      }
      setCurrentUserSession(profile, res.token)
      onSuccess?.(profile)
      onClose()
    } catch (err) {
      if (isAxiosError(err)) {
        const msg = (err.response?.data as { message?: string } | undefined)?.message
        setError(msg || 'Impossible de vous authentifier. Vérifiez vos identifiants.')
      } else {
        setError('Une erreur réseau est survenue.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 sm:p-8 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition rounded-full p-1.5 hover:bg-white/10"
          aria-label="Fermer"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal/20 text-teal mb-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
          <p className="mt-2 text-xs text-white/70 leading-relaxed">{subtitle}</p>
        </div>

        <div className="mt-6 flex rounded-lg bg-black/40 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => {
              setTab('register')
              setError('')
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition ${
              tab === 'register' ? 'bg-teal text-ink shadow' : 'text-white/60 hover:text-white'
            }`}
          >
            Créer un compte
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('login')
              setError('')
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition ${
              tab === 'login' ? 'bg-teal text-ink shadow' : 'text-white/60 hover:text-white'
            }`}
          >
            Se connecter
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg bg-red-950/80 border border-red-500/50 p-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">
                Nom complet ou Pseudonyme
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Dédé Mbuyi"
                required
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-teal focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">
              Adresse e-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@exemple.com"
              required
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-teal focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              minLength={6}
              required
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-teal focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-teal py-2.5 text-sm font-bold uppercase tracking-wider text-ink hover:bg-teal-light transition shadow-lg mt-2 disabled:opacity-60"
          >
            {loading
              ? 'Validation...'
              : tab === 'register'
                ? 'Créer mon compte'
                : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  )
}
