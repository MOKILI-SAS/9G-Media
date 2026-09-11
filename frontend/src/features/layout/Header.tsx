import { Link, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HEADER_NAV, SITE } from '../../shared/config/site'
import { cn } from '../../shared/lib/cn'
import { useUiStore } from '../../shared/lib/uiStore'
import { BrandLogo } from '../../shared/ui/BrandLogo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'whitespace-nowrap border-b-2 border-transparent px-2 py-2 text-[12px] font-semibold tracking-wide text-white/75 transition hover:text-white xl:px-2.5 xl:text-[13px]',
    isActive && 'border-teal text-teal',
  )

export function Header() {
  const { t, i18n } = useTranslation()
  const mobileOpen = useUiStore((s) => s.mobileOpen)
  const setMobileOpen = useUiStore((s) => s.setMobileOpen)
  const lang = i18n.language.startsWith('en') ? 'en' : 'fr'

  function switchLang(next: 'fr' | 'en') {
    void i18n.changeLanguage(next)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <BrandLogo className="h-9 w-9 rounded-md sm:h-10 sm:w-10" />
          <div className="flex flex-col">
            <span className="font-display text-[15px] font-bold tracking-[0.04em] sm:text-base leading-none">9G MÉDIA</span>
            <a
              href={SITE.mokili}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[10px] text-teal hover:underline leading-tight mt-0.5"
            >
              Propulsé par MOKILI
            </a>
          </div>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Principal">
          {HEADER_NAV.map((item) => (
            <NavLink key={item.path} to={item.path} end={'end' in item && item.end} className={linkClass}>
              {t(item.navKey)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          {/* CMS Admin direct button */}
          <Link
            to="/cms"
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold bg-teal/20 text-teal hover:bg-teal hover:text-ink px-2.5 py-1 rounded transition border border-teal/40"
            title="Espace Administrateur CMS & Analytique"
          >
            <span>⚙️ CMS Admin</span>
          </Link>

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
            <NavLink to="/cms" onClick={() => setMobileOpen(false)} className="py-3 text-sm font-bold text-teal">
              ⚙️ CMS & Dashboard Administrateur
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
  )
}
