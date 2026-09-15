import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '../../shared/lib/cn'
import { BrandLogo } from '../../shared/ui/BrandLogo'
import { getCurrentUser, logout, type UserProfile } from '../../shared/lib/community'
import { AuthModal } from '../auth/AuthModal'

const MAIN_NAV_ITEMS = [
  {
    path: '/',
    label: 'Home',
    end: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    path: '/articles',
    label: 'Articles',
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
        <path d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10l6 6v8a2 2 0 0 1-2 2z" />
        <polyline points="14 4 14 10 20 10" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    path: '/emissions',
    label: 'Émissions',
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <polyline points="17 2 12 7 7 2" />
      </svg>
    ),
  },
  {
    path: '/documentaire',
    label: 'Documentaires',
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    ),
  },
]

export function Header() {
  const { i18n } = useTranslation()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [plusOpen, setPlusOpen] = useState(false)
  const lang = i18n.language.startsWith('en') ? 'en' : 'fr'

  useEffect(() => {
    setUser(getCurrentUser())
    const handleAuth = () => setUser(getCurrentUser())
    window.addEventListener('9g_auth_change', handleAuth)
    return () => window.removeEventListener('9g_auth_change', handleAuth)
  }, [])

  function switchLang(next: 'fr' | 'en') {
    void i18n.changeLanguage(next)
  }

  function handleLogout() {
    logout()
    setUser(null)
    setMenuOpen(false)
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/85 text-white backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Logo Brand in Dark Badge (White Text) */}
          <Link to="/" className="flex shrink-0 items-center gap-2 group">
            <div className="flex items-center gap-2.5 rounded-xl bg-black/60 border border-white/15 px-3 py-1.5 backdrop-blur-md shadow-lg transition group-hover:border-teal/50">
              <BrandLogo className="h-7 w-7 rounded-md transition-transform group-hover:scale-105" />
              <span className="font-display text-base sm:text-lg font-black tracking-widest text-white leading-none">
                9G MÉDIA
              </span>
            </div>
          </Link>

          {/* Center Navigation: TRACE+ Floating Capsule Pill */}
          <nav className="hidden min-w-0 items-center justify-center sm:flex" aria-label="Principal">
            <div className="flex items-center gap-1 sm:gap-2 rounded-full border border-white/15 bg-black/65 px-4 py-1.5 shadow-2xl backdrop-blur-md">
              {MAIN_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200',
                      isActive
                        ? 'bg-white/15 text-white font-bold shadow-sm'
                        : 'text-white/70 hover:text-white hover:bg-white/10',
                    )
                  }
                >
                  <span className="opacity-90">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}

              {/* Plus Dropdown Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPlusOpen(!plusOpen)}
                  onBlur={() => setTimeout(() => setPlusOpen(false), 200)}
                  className={cn(
                    'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200',
                    plusOpen ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
                  )}
                  aria-expanded={plusOpen}
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Plus</span>
                </button>

                {plusOpen && (
                  <div className="absolute left-0 top-full mt-2 w-48 rounded-2xl border border-white/15 bg-[#141416]/95 p-2 shadow-2xl backdrop-blur-xl z-50 text-xs">
                    <NavLink
                      to="/portrait"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white font-semibold transition"
                    >
                      <span>👤</span>
                      <span>Portraits</span>
                    </NavLink>
                    <NavLink
                      to="/services"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white font-semibold transition"
                    >
                      <span>💼</span>
                      <span>Services & Devis</span>
                    </NavLink>
                    <NavLink
                      to="/equipe"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white font-semibold transition"
                    >
                      <span>👥</span>
                      <span>Équipe Rédactionnelle</span>
                    </NavLink>
                    <NavLink
                      to="/contact"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white font-semibold transition"
                    >
                      <span>✉️</span>
                      <span>Contactez-nous</span>
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          </nav>

          {/* Right Actions: Green 9G SE CONNECTER Button & Language Switch */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            {/* Green 9G CTA Button / User Profile */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 rounded-full border border-teal/60 bg-teal/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal/25 transition shadow-lg"
                >
                  <img src={user.avatar} alt={user.name} className="h-6 w-6 rounded-full object-cover border border-teal" />
                  <span className="hidden sm:inline max-w-[110px] truncate">{user.name}</span>
                  <span className="text-[10px] text-teal">▼</span>
                </button>

                {menuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-slate-900 p-2 shadow-2xl text-xs z-50 text-white"
                    onClick={() => setMenuOpen(false)}
                  >
                    <div className="p-2 border-b border-white/10 mb-1">
                      <p className="font-bold truncate">{user.name}</p>
                      <p className="text-[10px] text-white/50 truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-2 py-1.5 rounded-lg text-red-400 hover:bg-white/10 font-semibold"
                    >
                      Se déconnecter
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center justify-center rounded-full bg-teal hover:bg-teal-deep px-4 sm:px-6 py-2 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-teal/25 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                SE CONNECTER
              </button>
            )}

            {/* Language Switch */}
            <div className="flex items-center rounded-full bg-white/5 p-0.5 text-[11px] font-bold border border-white/10" role="group" aria-label="Langue">
              <button
                type="button"
                className={cn('rounded-full px-2 py-0.5 transition', lang === 'fr' ? 'bg-teal text-white font-extrabold' : 'text-white/60 hover:text-white')}
                onClick={() => switchLang('fr')}
                aria-pressed={lang === 'fr'}
              >
                FR
              </button>
              <button
                type="button"
                className={cn('rounded-full px-2 py-0.5 transition', lang === 'en' ? 'bg-teal text-white font-extrabold' : 'text-white/60 hover:text-white')}
                onClick={() => switchLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser)
          setAuthOpen(false)
        }}
      />
    </>
  )
}
