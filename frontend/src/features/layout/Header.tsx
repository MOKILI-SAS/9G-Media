import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HEADER_NAV } from '../../shared/config/site'
import { cn } from '../../shared/lib/cn'
import { useUiStore } from '../../shared/lib/uiStore'
import { BrandLogo } from '../../shared/ui/BrandLogo'
import { getCurrentUser, logout, type UserProfile } from '../../shared/lib/community'
import { AuthModal } from '../auth/AuthModal'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'whitespace-nowrap border-b-2 border-transparent px-2 py-2 text-[12px] font-semibold tracking-wide text-white/75 transition hover:text-white xl:px-2.5 xl:text-[13px]',
    isActive && 'border-teal text-teal',
  )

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
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <BrandLogo className="h-9 w-9 rounded-md sm:h-10 sm:w-10" />
            <span className="font-display text-[15px] font-bold tracking-[0.04em] sm:text-base leading-none">9G MÉDIA</span>
          </Link>

          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Principal">
            {HEADER_NAV.map((item) => (
              <NavLink key={item.path} to={item.path} end={'end' in item && item.end} className={linkClass}>
                {t(item.navKey)}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:ml-0">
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
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:border-teal hover:text-teal transition"
              >
                <span>👤</span>
                <span className="hidden sm:inline">Connexion</span>
              </button>
            )}

            {/* Language Switch */}
            <div className="flex items-center text-[11px] font-semibold tracking-wider" role="group" aria-label="Language">
              <button
                type="button"
                className={cn('px-2 py-1', lang === 'fr' ? 'text-teal' : 'text-white/55 hover:text-white')}
                onClick={() => switchLang('fr')}
                aria-pressed={lang === 'fr'}
              >
                FR
              </button>
              <span className="text-white/25">|</span>
              <button
                type="button"
                className={cn('px-2 py-1', lang === 'en' ? 'text-teal' : 'text-white/55 hover:text-white')}
                onClick={() => switchLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              className="ml-1 inline-flex h-10 w-10 items-center justify-center text-white lg:hidden"
              aria-expanded={mobileOpen}
              aria-label={t('nav.menu')}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <span className="text-lg leading-none">{mobileOpen ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="border-t border-white/10 bg-ink px-4 py-3 lg:hidden">
            <nav className="flex flex-col divide-y divide-white/10" aria-label="Mobile">
              {HEADER_NAV.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={'end' in item && item.end}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-sm font-medium text-white"
                >
                  {t(item.navKey)}
                </NavLink>
              ))}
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
