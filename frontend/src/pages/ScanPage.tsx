import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Container, PageHero, Section } from '../shared/ui/Section'

export function ScanPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const hostId = 'nineg-qr-reader'
  const scannerRef = useRef<{ clear: () => Promise<void> } | null>(null)
  const [active, setActive] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      void scannerRef.current?.clear().catch(() => undefined)
    }
  }, [])

  async function start() {
    setError(null)
    try {
      const { Html5QrcodeScanner } = await import('html5-qrcode')
      const scanner = new Html5QrcodeScanner(hostId, { fps: 8, qrbox: 220 }, false)
      scannerRef.current = scanner
      setActive(true)
      scanner.render(
        (decoded) => {
          void scanner.clear().catch(() => undefined)
          setActive(false)
          if (decoded.startsWith('9G-')) {
            void navigate(`/booking/confirmation/${decoded}`)
            return
          }
          try {
            const url = new URL(decoded)
            if (url.origin !== window.location.origin) return
            const parts = url.pathname.split('/').filter(Boolean)
            const idx = parts.indexOf('confirmation')
            const ref = idx >= 0 ? parts[idx + 1] : undefined
            if (ref) void navigate(`/booking/confirmation/${ref}`)
          } catch {
            /* ignore unknown QR payloads */
          }
        },
        () => undefined,
      )
    } catch {
      setError(t('form.network'))
      setActive(false)
    }
  }

  async function stop() {
    await scannerRef.current?.clear().catch(() => undefined)
    scannerRef.current = null
    setActive(false)
  }

  return (
    <>
      <PageHero title={t('scan.title')} lead={t('scan.lead')} />
      <Section>
        <Container className="max-w-lg">
          <p className="text-sm text-neutral/70">{t('scan.hint')}</p>
          <div className="mt-4 flex gap-3">
            <button type="button" className="inline-flex h-10 items-center bg-teal px-4 text-sm font-semibold text-ink disabled:opacity-50" onClick={() => void start()} disabled={active}>
              {t('scan.start')}
            </button>
            <button type="button" className="inline-flex h-10 items-center border border-ink/15 px-4 text-sm font-semibold text-ink disabled:opacity-50" onClick={() => void stop()} disabled={!active}>
              {t('scan.stop')}
            </button>
          </div>
          {error ? <p className="mt-3 text-sm text-error">{error}</p> : null}
          <div id={hostId} className="mt-6 overflow-hidden rounded-xl border border-base-300 bg-white p-3" />
        </Container>
      </Section>
    </>
  )
}
