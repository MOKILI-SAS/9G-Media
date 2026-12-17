import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HERO_ROTATING_SLIDES, photoForTone } from '../../shared/config/media'
import { RUBRICS } from '../../shared/config/site'
import { resolveMediaUrl } from '../../shared/lib/api'
import { getYouTubeThumbnailUrl } from '../../shared/lib/youtube'
import type { NewsDto } from '../../shared/types/api'
import { HeroSearch } from './HeroSearch'

interface HeroSlideView {
  key: string
  src: string
  badge?: string
  isVideo?: boolean
  title: string
  subtitle: string
  ctaText: string
  ctaLink: string
}

export function Hero({ articles = [] }: { articles?: NewsDto[] }) {
  const { t, i18n } = useTranslation()
  const isEn = i18n.language.startsWith('en')
  const reduce = useReducedMotion()
  const [slide, setSlide] = useState(0)

  const featured = articles.filter((a) => a.isFeatured)
  const heroPool = featured.length > 0 ? featured : articles.slice(0, 5)

  const slides: HeroSlideView[] =
    heroPool.length > 0
      ? heroPool.map((art, idx) => {
          const rubric = RUBRICS.find((r) => r.slug === art.rubric)
          const fallbackSlide = HERO_ROTATING_SLIDES[idx % HERO_ROTATING_SLIDES.length]
          const fallbackUrl = getYouTubeThumbnailUrl(art.youtubeUrl) || fallbackSlide?.src || photoForTone(art.coverTone)
          return {
            key: art.id,
            src: resolveMediaUrl(art.imageUrl) || fallbackUrl,
            badge: rubric ? t(rubric.navKey) : art.rubric,
            isVideo: Boolean(art.youtubeUrl),
            title: art.title,
            subtitle: art.excerpt,
            ctaText: isEn ? 'READ FEATURED STORY →' : "LIRE L'ARTICLE À LA UNE →",
            ctaLink: `/lire/${art.slug}`,
          }
        })
      : HERO_ROTATING_SLIDES.map((s, idx) => ({
          key: s.src + idx,
          src: s.src,
          badge: isEn ? 'Front page' : 'À la une',
          title: s.title,
          subtitle: s.subtitle,
          ctaText: s.ctaText,
          ctaLink: s.ctaLink,
        }))

  const safeIndex = slides.length > 0 ? slide % slides.length : 0

  const handleNext = useCallback(() => {
    setSlide((curr) => (curr + 1) % slides.length)
  }, [slides.length])

  const handlePrev = useCallback(() => {
    setSlide((curr) => (curr - 1 + slides.length) % slides.length)
  }, [slides.length])

  useEffect(() => {
    if (reduce || slides.length <= 1) return
    const timer = window.setInterval(handleNext, 5500)
    return () => window.clearInterval(timer)
  }, [handleNext, reduce, slides.length])

  const current = slides[safeIndex] ?? slides[0]
  if (!current) return null

  return (
    <section
      className="relative min-h-[640px] h-[86vh] max-h-[920px] w-full overflow-hidden bg-black text-white"
      aria-label={isEn ? 'Featured stories' : 'À la une'}
    >
      <div className="absolute inset-0">
        <AnimatePresence initial={false} mode="wait">
          <motion.img
            key={current.key}
            src={current.src}
            alt={current.title}
            className="absolute inset-0 h-full w-full object-cover object-center"
            initial={reduce ? false : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: reduce ? 1 : 1.08 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: reduce ? 0 : 0.8, ease: 'easeInOut' },
              scale: { duration: reduce ? 0 : 6.5, ease: 'easeOut' },
            }}
          />
        </AnimatePresence>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/85 via-black/40 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[500px] bg-gradient-to-t from-black via-black/80 to-transparent z-10" />

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Précédent"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/50 text-white/80 hover:bg-teal hover:text-ink border border-white/20 backdrop-blur-md transition-all duration-200 hover:scale-110 shadow-2xl"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Suivant"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/50 text-white/80 hover:bg-teal hover:text-ink border border-white/20 backdrop-blur-md transition-all duration-200 hover:scale-110 shadow-2xl"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </>
      )}

      <div className="relative z-20 flex h-full flex-col items-center justify-end px-4 pb-10 sm:pb-14 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-teal px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-ink shadow">
              {isEn ? 'Featured' : 'À la une'}
            </span>
            {current.badge && (
              <span className="rounded-full border border-white/25 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white/90 backdrop-blur-md">
                {current.badge}
              </span>
            )}
            {current.isVideo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow">
                <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 fill-current">
                  <path d="M8 5v14l11-7z" />
                </svg>
                <span>Vidéo</span>
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.h1
              key={current.key + '-title'}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="font-display text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] leading-tight"
            >
              <Link to={current.ctaLink} className="hover:text-teal transition-colors">
                {current.title}
              </Link>
            </motion.h1>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.p
              key={current.key + '-sub'}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mt-3 max-w-2xl text-xs sm:text-sm font-medium text-white/90 drop-shadow-md line-clamp-2"
            >
              {current.subtitle}
            </motion.p>
          </AnimatePresence>

          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="mt-5"
          >
            <Link
              to={current.ctaLink}
              className="inline-flex items-center justify-center rounded-full border-2 border-teal bg-black/45 px-7 py-2.5 text-xs sm:text-sm font-black uppercase tracking-[0.18em] text-teal hover:bg-teal hover:text-ink transition-all duration-300 shadow-2xl backdrop-blur-md hover:scale-105"
            >
              {current.ctaText}
            </Link>
          </motion.div>

          <div className="w-full mt-4 max-w-xl">
            <HeroSearch />
          </div>

          {slides.length > 1 && (
            <div className="mt-5 flex items-center justify-center gap-2">
              {slides.map((item, idx) => (
                <button
                  key={item.key}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setSlide(idx)}
                  className={`transition-all duration-300 ${
                    idx === safeIndex
                      ? 'w-6 h-2 rounded-full bg-teal'
                      : 'w-2 h-2 rounded-full bg-white/40 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
