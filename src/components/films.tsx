'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { Film } from '@/lib/types'
import { useAutoplay, useMedia } from '@/lib/use-media'

/**
 * Full-screen films behind normal scrolling text. The stage stays put while the
 * chapters scroll over it, and the film for the chapter in view fades in.
 */
export function Films({ films }: { films: Film[] }) {
  const root = useRef<HTMLElement>(null)
  const chapters = useRef<(HTMLElement | null)[]>([])
  const players = useRef<(HTMLVideoElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [onScreen, setOnScreen] = useState(true)
  const [choice, setChoice] = useState<boolean | null>(null) // null until the visitor presses play or pause
  const [showing, setShowing] = useState<Record<string, boolean>>({})
  const autoplay = useAutoplay()
  const tall = useMedia('(max-aspect-ratio: 4/5)')
  const playing = choice ?? autoplay

  useEffect(() => {
    const chapterWatcher = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(chapters.current.indexOf(entry.target as HTMLElement))
      }),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    chapters.current.forEach((chapter) => chapter && chapterWatcher.observe(chapter))
    const stageWatcher = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    if (root.current) stageWatcher.observe(root.current)
    return () => { chapterWatcher.disconnect(); stageWatcher.disconnect() }
  }, [films.length])

  useEffect(() => {
    players.current.forEach((player, index) => {
      if (!player) return
      if (index !== active || !playing || !onScreen) return player.pause()
      player.muted = true // React does not reliably write this attribute, and autoplay depends on it
      player.play().catch((error: Error) => { if (error.name === 'NotAllowedError') setChoice(false) })
    })
  }, [active, playing, onScreen, tall])

  const go = (index: number) => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    chapters.current[index]?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
  }

  return (
    <section ref={root} className="films" aria-label="What we do, in film">
      <div className="stage" aria-hidden="true">
        {films.map((film, index) => {
          // Only the current film loads, plus the next one on larger screens.
          const wanted = playing && (index === active || (!tall && index === active + 1))
          const source = tall ? film.mobile : film.desktop
          return (
            <div key={film.id} className="film" data-active={index === active || undefined}>
              {film.poster && (
                <picture>
                  {film.posterMobile && <source media="(max-aspect-ratio: 4/5)" srcSet={film.posterMobile} />}
                  { }
                  <img src={film.poster} alt="" fetchPriority={index === 0 ? 'high' : 'low'} loading={index === 0 ? 'eager' : 'lazy'} />
                </picture>
              )}
              <video
                ref={(element) => { players.current[index] = element }}
                src={wanted || showing[film.id + source] ? source : undefined}
                muted loop playsInline preload={index === active ? 'auto' : 'metadata'} tabIndex={-1}
                data-showing={showing[film.id + source] || undefined}
                onPlaying={() => setShowing((now) => ({ ...now, [film.id + source]: true }))}
                onError={() => setShowing((now) => ({ ...now, [film.id + source]: false }))}
              />
            </div>
          )
        })}
      </div>

      <div className="chapters">
        {films.map((film, index) => {
          const Title = index === 0 ? 'h1' : 'h2'
          return (
            <article key={film.id} ref={(element) => { chapters.current[index] = element }} className="chapter" data-active={index === active || undefined}>
              <div className="wrap chapter-text">
                <span className="sr-only">Film: {film.alt}.</span>
                <Title>{film.title}</Title>
                {film.description && <p>{film.description}</p>}
                {film.ctaLabel && <Link href={film.ctaHref} className="button">{film.ctaLabel}</Link>}
              </div>
            </article>
          )
        })}
      </div>

      <div className="film-controls">
        <div className="wrap">
          <div className="glass">
            <button type="button" onClick={() => setChoice(!playing)} aria-label={playing ? 'Pause films' : 'Play films'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M7 5h4v14H7zM14 5h4v14h-4z" /> : <path d="M8 5l11 7-11 7z" />}</svg>
            </button>
            {films.length > 1 && (
              <>
                <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous film">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7" className="stroke" /></svg>
                </button>
                <button type="button" onClick={() => go(active + 1)} disabled={active === films.length - 1} aria-label="Next film">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" className="stroke" /></svg>
                </button>
                <div className="rail">
                  {films.map((film, index) => (
                    <button key={film.id} type="button" onClick={() => go(index)} aria-label={`Film ${index + 1}: ${film.title}`} aria-current={index === active || undefined}><span /></button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
