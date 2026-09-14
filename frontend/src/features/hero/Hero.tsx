import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HERO_ROTATING_SLIDES, type HeroSlideItem } from '../../shared/config/media'
import { HeroSearch } from './HeroSearch'

export function Hero() {
  const reduce = useReducedMotion()
  const [slide, setSlide] = useState(0)

  const slides: HeroSlideItem[] = HERO_ROTATING_SLIDES

  const handleNext = useCallback(() => {
    setSlide((curr) => (curr + 1) % slides.length)
  }, [slides.length])

  const handlePrev = useCallback(() => {
    setSlide((curr) => (curr - 1 + slides.length) % slides.length)
  }, [slides.length])

  // Continuous infinite looping without pausing
  useEffect(() => {
    if (reduce) return
    const timer = window.setInterval(handleNext, 4500)
    return () => window.clearInterval(timer)
  }, [handleNext, reduce])

  const current = slides[slide] ?? slides[0]
  if (!current) return null

  return (
    <section
      className="relative min-h-[640px] h-[86vh] max-h-[920px] w-full overflow-hidden bg-black text-white"
      aria-label="À la une"
    >
      {/* Background Image Carousel with Zoom & Crossfade */}
      <div className="absolute inset-0">
        <AnimatePresence initial={false} mode="wait">
          <motion.img
            key={current.src}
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

      {/* Cinematic Vignettes: Top Shadow for Header readability + Bottom Gradient for Text */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/85 via-black/40 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[480px] bg-gradient-to-t from-black via-black/75 to-transparent z-10" />

      {/* Side Navigation Arrow: Left (<) */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Précédent"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/50 text-white/80 hover:bg-[#f25c05] hover:text-white border border-white/20 backdrop-blur-md transition-all duration-200 hover:scale-110 shadow-2xl"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      {/* Side Navigation Arrow: Right (>) */}
      <button
        type="button"
        onClick={handleNext}
        aria-label="Suivant"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/50 text-white/80 hover:bg-[#f25c05] hover:text-white border border-white/20 backdrop-blur-md transition-all duration-200 hover:scale-110 shadow-2xl"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* Bottom Center Content (Trace+ Exact Presentation) */}
      <div className="relative z-20 flex h-full flex-col items-center justify-end px-4 pb-10 sm:pb-14 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          {/* Rotating Main Title */}
          <AnimatePresence mode="wait">
            <motion.h1
              key={current.title}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="font-display text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] leading-tight sm:leading-none"
            >
              {current.title}
            </motion.h1>
          </AnimatePresence>

          {/* Subtitle / Tagline */}
          <AnimatePresence mode="wait">
            <motion.p
              key={current.subtitle}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mt-3.5 text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-white/90 drop-shadow-md"
            >
              {current.subtitle}
            </motion.p>
          </AnimatePresence>

          {/* Outlined Pill CTA Button (TRACE+ style) */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="mt-5"
          >
            <Link
              to={current.ctaLink}
              className="inline-flex items-center justify-center rounded-full border-2 border-[#f25c05] bg-black/40 px-8 py-2.5 text-xs sm:text-sm font-black uppercase tracking-[0.22em] text-[#f25c05] hover:bg-[#f25c05] hover:text-white transition-all duration-300 shadow-2xl backdrop-blur-md hover:scale-105"
            >
              {current.ctaText}
            </Link>
          </motion.div>

          {/* Search bar inside Hero (TRACE+ style) */}
          <div className="w-full mt-4 max-w-xl">
            <HeroSearch />
          </div>

          {/* Carousel Dots Pagination */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {slides.map((item, idx) => (
              <button
                key={item.src + idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlide(idx)}
                className={`transition-all duration-300 ${
                  idx === slide
                    ? 'w-6 h-2 rounded-full bg-[#f25c05]'
                    : 'w-2 h-2 rounded-full bg-white/40 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

