import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HERO_SLIDES } from '../../shared/config/media'
import { cn } from '../../shared/lib/cn'
import { AfricaMark } from '../../shared/ui/Section'
import { HeroSearch } from './HeroSearch'

export function Hero() {
  const { t } = useTranslation()
  const reduce = useReducedMotion()
  const videoSrc = import.meta.env.VITE_HERO_VIDEO?.trim() ?? ''
  const youtubeId = import.meta.env.VITE_HERO_YOUTUBE?.trim() ?? ''
  const [slide, setSlide] = useState(0)
  const useSlideshow = !videoSrc && !youtubeId

  useEffect(() => {
    if (!useSlideshow || reduce) return
    const id = window.setInterval(() => {
      setSlide((current) => (current + 1) % HERO_SLIDES.length)
    }, 6500)
    return () => window.clearInterval(id)
  }, [useSlideshow, reduce, slide])

  const current = HERO_SLIDES[slide] ?? HERO_SLIDES[0]
  if (!current) return null

  return (
    <section className="relative min-h-[70vh] overflow-hidden bg-ink text-white lg:min-h-[88vh]">
      {videoSrc ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          poster={HERO_SLIDES[0]?.src}
          playsInline
          muted
          loop
          autoPlay
          preload="metadata"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      ) : null}
      {youtubeId && !videoSrc ? (
        <iframe
          className="pointer-events-none absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2"
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${youtubeId}&playsinline=1`}
          title="9G MÉDIA"
          allow="autoplay; encrypted-media"
        />
      ) : null}
      {useSlideshow ? (
        <div className="absolute inset-0">
          <AnimatePresence initial={false} mode="wait">
            <motion.img
              key={current.src}
              src={current.src}
              alt={t(current.captionKey)}
              className="absolute inset-0 h-full w-full object-cover"
              initial={reduce ? false : { opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: reduce ? 1 : 1.12 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: reduce ? 0 : 0.9, ease: 'easeOut' },
                scale: { duration: reduce ? 0 : 6.5, ease: 'linear' },
              }}
            />
          </AnimatePresence>
        </div>
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/40" />
      <div className="pointer-events-none absolute -right-16 top-10 h-[28rem] w-[28rem] text-teal opacity-[0.12]">
        <AfricaMark className="h-full w-full" />
      </div>

      <div className="relative mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-4 py-20 sm:px-6 lg:min-h-[88vh]">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-teal">{t('hero.kicker')}</p>
          <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">{t('hero.title')}</h1>
          <p className="mt-5 max-w-2xl text-base text-white/85 sm:text-lg">{t('hero.subtitle')}</p>
          <HeroSearch />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/articles"
              className="inline-flex h-12 items-center justify-center rounded-full bg-teal px-7 text-sm font-bold text-ink hover:bg-teal-light transition shadow-lg"
            >
              {t('hero.ctaPrimary')}
            </Link>
            <Link
              to="/emissions"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white hover:text-ink transition backdrop-blur-sm"
            >
              ▶ Nos Émissions
            </Link>
          </div>
          {useSlideshow ? (
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-white/60">{t(current.captionKey)}</p>
          ) : (
            <p className="mt-6 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">{t('hero.proof')}</p>
          )}
        </motion.div>
      </div>

      {useSlideshow ? (
        <div className="absolute bottom-6 left-1/2 z-10 flex w-[min(100%-2rem,72rem)] -translate-x-1/2 gap-2">
          {HERO_SLIDES.map((item, index) => (
            <button
              key={item.src}
              type="button"
              className={cn('h-1.5 flex-1 rounded-full transition', index === slide ? 'bg-teal' : 'bg-white/30 hover:bg-white/55')}
              aria-label={t(item.captionKey)}
              aria-current={index === slide ? 'true' : undefined}
              onClick={() => setSlide(index)}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
