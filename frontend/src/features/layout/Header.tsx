import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HEADER_NAV } from '../../shared/config/site'
import { cn } from '../../shared/lib/cn'
import { useUiStore } from '../../shared/lib/uiStore'
import { BrandLogo } from '../../shared/ui/BrandLogo'
import { getCurrentUser, logout, type UserProfile } from '../../shared/lib/community'
import { AuthModal } from '../auth/AuthModal'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'whitespace-nowrap border-b-2 border-transparent px-2.5 py-2 text-[12px] font-semibold tracking-wide text-white/80 transition hover:text-white xl:px-3 xl:text-[13px]',
    isActive && 'border-teal text-teal font-bold',
  )

export function Header() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const mobileOpen = useUiStore((s) => s.mobileOpen)
  const setMobileOpen = useUiStore((s) => s.setMobileOpen)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [headerSearch, setHeaderSearch] = useState('')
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

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (headerSearch.trim()) {
      navigate(`/recherche?q=${encodeURIComponent(headerSearch.trim())}`)
      setHeaderSearch('')
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Logo Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5 group" onClick={() => setMobileOpen(false)}>
            <BrandLogo className="h-9 w-9 rounded-md sm:h-10 sm:w-10 transition-transform group-hover:scale-105" />
            <span className="font-display text-[17px] font-extrabold tracking-[0.05em] sm:text-xl leading-none">
              9G MÉDIA
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex" aria-label="Principal">
            {HEADER_NAV.map((item) => (
              <NavLink key={item.path} to={item.path} end={'end' in item && item.end} className={linkClass}>
                {t(item.navKey)}
              </NavLink>
            ))}
          </nav>

          {/* Actions: Search, User, Lang, Hamburger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Desktop / Tablet Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative hidden md:flex items-center">
              <input
                type="search"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Rechercher des vidéos, articles..."
                className="w-48 lg:w-60 xl:w-72 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 pl-8 text-xs text-white placeholder-white/50 focus:border-teal focus:bg-white/15 focus:outline-none transition-all"
              />
              <button
                type="submit"
                aria-label="Lancer la recherche"
                className="absolute left-2.5 text-white/50 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
              </button>
            </form>

            {/* Mobile Search Link */}
            <Link
              to="/recherche"
              aria-label="Recherche sur 9G MÉDIA"
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white transition"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </Link>

            {/* User Account / Login Button */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 rounded-full border border-teal/40 bg-teal/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal/20 transition"
                >
                  <img src={user.avatar} alt={user.name} className="h-6 w-6 rounded-full object-cover border border-teal" />
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
                  <span className="text-[9px] text-teal">▼</span>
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
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:border-teal hover:text-teal transition"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span className="hidden sm:inline">Connexion</span>
              </button>
            )}

            {/* Language Switch */}
            <div className="flex items-center rounded-full bg-white/5 p-0.5 text-[11px] font-bold border border-white/10" role="group" aria-label="Langue">
              <button
                type="button"
                className={cn('rounded-full px-2 py-0.5 transition', lang === 'fr' ? 'bg-teal text-ink font-extrabold' : 'text-white/60 hover:text-white')}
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
              {HEADER_NAV.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={'end' in item && item.end}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-sm font-semibold text-white hover:text-teal"
                >
                  {t(item.navKey)}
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
