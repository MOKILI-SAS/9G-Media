import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '../../shared/lib/cn'
import { useUiStore } from '../../shared/lib/uiStore'
import { BrandLogo } from '../../shared/ui/BrandLogo'
import { getCurrentUser, logout, type UserProfile } from '../../shared/lib/community'
import { AuthModal } from '../auth/AuthModal'

const NAV_ITEMS = [
  { path: '/', label: 'Accueil', icon: '⌂', end: true },
  { path: '/articles', label: 'Articles', icon: '📰' },
  { path: '/emissions', label: 'Émissions', icon: '📺' },
  { path: '/documentaire', label: 'Documentaires', icon: '🌍' },
  { path: '/portrait', label: 'Portraits', icon: '👤' },
  { path: '/services', label: 'Services', icon: '💼' },
  { path: '/equipe', label: 'Équipe', icon: '👥' },
]

export function Header() {
  const { t, i18n } = useTranslation()
  const mobileOpen = useUiStore((s) => s.mobileOpen)
  const setMobileOpen = useUiStore((s) => s.setMobileOpen)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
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
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Logo Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5 group" onClick={() => setMobileOpen(false)}>
            <BrandLogo className="h-9 w-9 rounded-md sm:h-10 sm:w-10 transition-transform group-hover:scale-105" />
            <span className="font-display text-lg font-black tracking-wider sm:text-xl leading-none">
              9G MÉDIA
            </span>
          </Link>

          {/* Desktop Navigation: TRACE+ Floating Capsule Pill */}
          <nav className="hidden min-w-0 items-center justify-center lg:flex" aria-label="Principal">
            <div className="flex items-center gap-1 rounded-full border border-white/15 bg-neutral-900/90 px-3.5 py-1.5 shadow-2xl backdrop-blur-md">
              {NAV_ITEMS.map((item) => (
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
                  <span className="text-sm leading-none opacity-80">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </nav>

          {/* Actions: Search Icon, Orange CTA / User, Language Switch, Hamburger */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            {/* Search Icon Link (No large input box in header as requested) */}
            <Link
              to="/recherche"
              aria-label="Rechercher sur 9G MÉDIA"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white transition duration-200"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </Link>

            {/* Orange CTA Button (TRACE+ style) / User Account Badge */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 rounded-full border border-[#f25c05]/60 bg-[#f25c05]/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#f25c05]/25 transition shadow-lg"
                >
                  <img src={user.avatar} alt={user.name} className="h-6 w-6 rounded-full object-cover border border-[#f25c05]" />
                  <span className="hidden sm:inline max-w-[110px] truncate">{user.name}</span>
                  <span className="text-[10px] text-[#f25c05]">▼</span>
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
                className="inline-flex items-center justify-center rounded-full bg-[#f25c05] hover:bg-[#d94f02] px-4 sm:px-5 py-2 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-[#f25c05]/25 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                SE CONNECTER
              </button>
            )}

            {/* Language Switch */}
            <div className="hidden sm:flex items-center rounded-full bg-white/5 p-0.5 text-[11px] font-bold border border-white/10" role="group" aria-label="Langue">
              <button
                type="button"
                className={cn('rounded-full px-2 py-0.5 transition', lang === 'fr' ? 'bg-[#f25c05] text-white font-extrabold' : 'text-white/60 hover:text-white')}
                onClick={() => switchLang('fr')}
                aria-pressed={lang === 'fr'}
              >
                FR
              </button>
              <button
                type="button"
                className={cn('rounded-full px-2 py-0.5 transition', lang === 'en' ? 'bg-teal text-ink font-extrabold' : 'text-white/60 hover:text-white')}
                onClick={() => switchLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
              aria-expanded={mobileOpen}
              aria-label={t('nav.menu')}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <span className="text-xl leading-none">{mobileOpen ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="border-t border-white/10 bg-ink px-4 py-4 lg:hidden">
            <nav className="flex flex-col divide-y divide-white/10" aria-label="Mobile">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-sm font-semibold text-white hover:text-[#f25c05] flex items-center gap-2"
                >
                  <span className="opacity-80">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
              <NavLink to="/recherche" onClick={() => setMobileOpen(false)} className="py-3 text-sm text-white/80">
                🔍 Rechercher
              </NavLink>
              <NavLink to="/mission" onClick={() => setMobileOpen(false)} className="py-3 text-sm text-white/80">
                {t('nav.mission')}
              </NavLink>
              <NavLink to="/participer" onClick={() => setMobileOpen(false)} className="py-3 text-sm text-white/80">
                {t('nav.participer')}
              </NavLink>
              <NavLink to="/contact" onClick={() => setMobileOpen(false)} className="py-3 text-sm text-white/80">
                {t('nav.contact')}
              </NavLink>
            </nav>
          </div>
        ) : null}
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
