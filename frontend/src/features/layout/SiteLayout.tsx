import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'

export function SiteLayout() {
  const { t, i18n } = useTranslation()
  useEffect(() => {
    document.title = t('meta.title')
    const desc = document.querySelector('meta[name="description"]')
    desc?.setAttribute('content', t('meta.description'))
  }, [t, i18n.language])

  return (
    <div className="flex min-h-screen flex-col bg-base-100" data-theme="nineg">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
