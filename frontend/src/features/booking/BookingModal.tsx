import { useEffect } from 'react'
import type { ServiceDto } from '../../shared/types/api'
import { BookingForm } from './BookingForm'

interface BookingModalProps {
  isOpen: boolean
  onClose: () => void
  service: ServiceDto | null
}

export function BookingModal({ isOpen, onClose, service }: BookingModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || !service) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-base-300 my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-base-300/80 bg-base-100 px-6 py-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal">
              Réservation 9G MÉDIA
            </span>
            <h3 className="font-display text-xl font-bold text-ink truncate max-w-md">
              {service.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-base-200 text-neutral/70 hover:bg-base-300 hover:text-ink transition"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6">
          <BookingForm serviceSlug={service.slug} />
        </div>
      </div>
    </div>
  )
}
