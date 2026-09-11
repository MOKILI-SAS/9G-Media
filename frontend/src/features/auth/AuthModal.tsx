import { useState } from 'react'
import { loginOrRegister, type UserProfile } from '../../shared/lib/community'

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
  const [error, setError] = useState('')

  if (!isOpen) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const cleanEmail = email.trim()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Veuillez entrer une adresse e-mail valide.')
      return
    }

    if (tab === 'register' && !name.trim()) {
      setError('Veuillez renseigner votre nom ou pseudonyme.')
      return
    }

    const fallbackName = cleanEmail.split('@')[0] || 'Lecteur'
    const user = loginOrRegister(name.trim() || fallbackName, cleanEmail)
    onSuccess?.(user)
    onClose()
  }

  function handleDemoLogin() {
    const demoUser = loginOrRegister('Aimé Mukendi (Kinshasa)', 'aime.mukendi@9gmedias.cd')
    onSuccess?.(demoUser)
    onClose()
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
          ✕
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

        {/* Tab switch */}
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
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-teal focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-teal py-2.5 text-sm font-bold uppercase tracking-wider text-ink hover:bg-teal-light transition shadow-lg mt-2"
          >
            {tab === 'register' ? 'Créer mon compte' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 text-center">
          <p className="text-[11px] text-white/50 mb-2">Pour tester sans remplir le formulaire :</p>
          <button
            type="button"
            onClick={handleDemoLogin}
            className="text-xs font-bold text-teal hover:underline inline-flex items-center gap-1"
          >
            ⚡ Connexion rapide en 1 clic (Profil Démo)
          </button>
        </div>
      </div>
    </div>
  )
}
