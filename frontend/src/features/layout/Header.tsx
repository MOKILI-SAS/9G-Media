import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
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

const MORE_NAV_ITEMS = [
  {
    path: '/portrait',
    label: 'Portraits & Trajectoires',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    path: '/services',
    label: 'Services & Devis',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
        <rect width="20" height="14" x="2" y="7" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    path: '/equipe',
    label: 'Équipe Rédactionnelle',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    path: '/contact',
    label: 'Contactez-nous',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
]

export function Header() {
  const { i18n } = useTranslation()
  const location = useLocation()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [plusOpen, setPlusOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const lang = i18n.language.startsWith('en') ? 'en' : 'fr'

  useEffect(() => {
    setUser(getCurrentUser())
    const handleAuth = () => setUser(getCurrentUser())
    window.addEventListener('9g_auth_change', handleAuth)
    return () => window.removeEventListener('9g_auth_change', handleAuth)
  }, [])

  // Close mobile nav on route change
  useEffect(() => {
    setMobileNavOpen(false)
    setPlusOpen(false)
  }, [location.pathname])

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileNavOpen])

  function switchLang(next: 'fr' | 'en') {
    void i18n.changeLanguage(next)
  }

  function handleLogout() {
    logout()
    setUser(null)
    setMenuOpen(false)
    setMobileNavOpen(false)
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/90 text-white backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-[4.25rem] sm:h-[4.5rem] max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
          {/* Logo Brand in Dark Badge (White Text) */}
          <Link to="/" className="flex shrink-0 items-center gap-2 group">
            <div className="flex items-center gap-2 sm:gap-2.5 rounded-xl bg-black/60 border border-white/15 px-2.5 sm:px-3 py-1.5 backdrop-blur-md shadow-lg transition group-hover:border-teal/50">
              <BrandLogo className="h-6 w-6 sm:h-7 sm:w-7 rounded-md transition-transform group-hover:scale-105" />
              <span className="font-display text-sm sm:text-lg font-black tracking-widest text-white leading-none whitespace-nowrap">
                9G MÉDIA
              </span>
            </div>
          </Link>

          {/* Desktop Center Navigation: Capsule Pill (Hidden on tablet/mobile < lg) */}
          <nav className="hidden lg:flex min-w-0 items-center justify-center" aria-label="Principal">
            <div className="flex items-center gap-1 xl:gap-2 rounded-full border border-white/15 bg-black/65 px-3 xl:px-4 py-1.5 shadow-2xl backdrop-blur-md">
              {MAIN_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 xl:px-3 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200',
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
                  onBlur={() => setTimeout(() => setPlusOpen(false), 250)}
                  className={cn(
                    'flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 xl:px-3 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200',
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
                  <div className="absolute left-0 top-full mt-2 w-52 rounded-2xl border border-white/15 bg-[#141416]/95 p-2 shadow-2xl backdrop-blur-xl z-50 text-xs">
                    {MORE_NAV_ITEMS.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white font-semibold transition"
                      >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </nav>

          {/* Right Actions: Connect Button, Language Switch & Mobile Hamburger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* CTA Button / User Profile */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-teal/60 bg-teal/15 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-white hover:bg-teal/25 transition shadow-lg shrink-0"
                >
                  <img src={user.avatar} alt={user.name} className="h-5 w-5 sm:h-6 sm:w-6 rounded-full object-cover border border-teal" />
                  <span className="hidden sm:inline max-w-[90px] md:max-w-[110px] truncate">{user.name}</span>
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
                className="inline-flex items-center justify-center rounded-full bg-teal hover:bg-teal-deep px-3 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-teal/25 transition-all duration-200 hover:scale-105 active:scale-95 whitespace-nowrap shrink-0"
              >
                Se connecter
              </button>
            )}

            {/* Language Switch */}
            <div className="flex items-center rounded-full bg-white/5 p-0.5 text-[11px] font-bold border border-white/10 shrink-0" role="group" aria-label="Langue">
              <button
                type="button"
                className={cn('rounded-full px-1.5 sm:px-2 py-0.5 transition text-[10px] sm:text-[11px]', lang === 'fr' ? 'bg-teal text-white font-extrabold' : 'text-white/60 hover:text-white')}
                onClick={() => switchLang('fr')}
                aria-pressed={lang === 'fr'}
              >
                FR
              </button>
              <button
                type="button"
                className={cn('rounded-full px-1.5 sm:px-2 py-0.5 transition text-[10px] sm:text-[11px]', lang === 'en' ? 'bg-teal text-white font-extrabold' : 'text-white/60 hover:text-white')}
                onClick={() => switchLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>

            {/* Mobile / Tablet Hamburger Toggle (Visible on < lg) */}
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10 transition shrink-0"
              aria-label={mobileNavOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu (Slide-over on < lg) */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-white/10 bg-[#0f1115] p-5 shadow-2xl text-white overflow-y-auto">
            {/* Header of Drawer */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <BrandLogo className="h-6 w-6 rounded-md" />
                <span className="font-display font-black text-sm tracking-wider">9G MÉDIA</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
                aria-label="Fermer"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Navigation Links */}
            <div className="mt-4 flex flex-col space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-teal mb-1 px-3">
                Navigation
              </span>
              {MAIN_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                      isActive ? 'bg-teal text-ink font-bold shadow' : 'text-white/80 hover:bg-white/10 hover:text-white'
                    )
                  }
                >
                  <span className="opacity-90">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}

              <span className="text-[10px] font-bold uppercase tracking-widest text-teal mt-4 mb-1 px-3">
                Rubriques & Services
              </span>
              {MORE_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                      isActive ? 'bg-teal text-ink font-bold shadow' : 'text-white/80 hover:bg-white/10 hover:text-white'
                    )
                  }
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>

            {/* Footer of Drawer */}
            <div className="mt-auto pt-6 border-t border-white/10 space-y-3">
              {user ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={user.avatar} alt={user.name} className="h-7 w-7 rounded-full object-cover border border-teal" />
                    <div className="min-w-0">
                      <p className="font-bold text-xs truncate">{user.name}</p>
                      <p className="text-[10px] text-white/50 truncate">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs text-red-400 hover:underline font-semibold shrink-0"
                  >
                    Quitter
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false)
                    setAuthOpen(true)
                  }}
                  className="w-full flex items-center justify-center rounded-xl bg-teal py-2.5 text-xs font-black uppercase tracking-wider text-ink shadow hover:bg-teal/80 transition"
                >
                  Se connecter
                </button>
              )}

              {/* Language Switch Mobile */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-white/60">Langue du site :</span>
                <div className="flex items-center rounded-full bg-white/10 p-0.5 text-xs font-bold border border-white/15">
                  <button
                    type="button"
                    className={cn('rounded-full px-2.5 py-1 transition', lang === 'fr' ? 'bg-teal text-white' : 'text-white/60')}
                    onClick={() => switchLang('fr')}
                  >
                    FR
                  </button>
                  <button
                    type="button"
                    className={cn('rounded-full px-2.5 py-1 transition', lang === 'en' ? 'bg-teal text-white' : 'text-white/60')}
                    onClick={() => switchLang('en')}
                  >
                    EN
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
