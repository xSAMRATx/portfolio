import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import type { Project } from '../api/types'
import { projectSlides } from '../lib/projectGallery'
import Icon from './ui/Icon'

/**
 * Slidable project thumbnails: auto-slides while on screen (pauses on hover,
 * focus, touch or drag, and for reduced-motion users), native swipe/scroll-snap
 * track, mouse drag, arrow + dot controls and keyboard support.
 * Fixed 16/9 box, so no layout shift.
 */
export default function ProjectGallery({ project }: { project: Project }) {
  const slides = projectSlides(project)
  const trackRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startX: number; startScroll: number } | null>(null)
  const [index, setIndex] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)

  // Only auto-slide cards actually on screen.
  useEffect(() => {
    const track = trackRef.current
    if (!track || slides.length < 2) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4,
    })
    observer.observe(track)
    return () => observer.disconnect()
  }, [slides.length])

  useEffect(() => {
    if (slides.length < 2 || paused || dragging || !inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Slight per-project offset so visible cards do not all slide in sync.
    const offset = [...project.title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 5
    const timer = window.setInterval(() => {
      const track = trackRef.current
      if (!track || track.clientWidth === 0) return
      const current = Math.round(track.scrollLeft / track.clientWidth)
      const next = (current + 1) % slides.length
      track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
      setIndex(next)
    }, 3500 + offset * 400)
    return () => window.clearInterval(timer)
  }, [slides.length, paused, dragging, inView, project.title])

  if (slides.length === 0) {
    return (
      <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,var(--accent-soft),transparent_60%)]">
        <span className="grid size-16 place-items-center rounded-2xl border border-line bg-card text-accent shadow-sm transition duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100">
          <Icon name="code" className="size-8" />
        </span>
      </div>
    )
  }

  const goTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const next = Math.max(0, Math.min(slides.length - 1, i))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: next * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' })
    setIndex(next)
  }

  const onScroll = () => {
    const track = trackRef.current
    if (track && track.clientWidth > 0) setIndex(Math.round(track.scrollLeft / track.clientWidth))
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') goTo(index + 1)
    else if (e.key === 'ArrowLeft') goTo(index - 1)
    else if (e.key === 'Home') goTo(0)
    else if (e.key === 'End') goTo(slides.length - 1)
    else return
    e.preventDefault()
  }

  // Mouse drag-to-slide (touch already swipes natively through the scroll track).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || slides.length < 2) return
    drag.current = { startX: e.clientX, startScroll: e.currentTarget.scrollLeft }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    e.currentTarget.scrollLeft = drag.current.startScroll - (e.clientX - drag.current.startX)
  }
  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    goTo(index) // settle on the nearest slide once snapping is back on
  }

  const arrowClass =
    'absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/45 text-white opacity-0 backdrop-blur transition hover:bg-black/65 focus-visible:opacity-100 group-hover:opacity-100 disabled:pointer-events-none disabled:opacity-0'

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${project.title} images`}
      className="relative size-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        tabIndex={slides.length > 1 ? 0 : undefined}
        aria-label={slides.length > 1 ? 'Use left and right arrow keys to slide' : undefined}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`flex size-full overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
        }`}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            className="size-full shrink-0 snap-start"
          >
            <img
              src={slide.src}
              alt={slide.alt}
              width={1200}
              height={675}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="size-full object-cover select-none"
            />
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label={`Previous image of ${project.title}`}
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
            className={`${arrowClass} left-3`}
          >
            <Icon name="chevronLeft" className="size-5" />
          </button>
          <button
            type="button"
            aria-label={`Next image of ${project.title}`}
            disabled={index === slides.length - 1}
            onClick={() => goTo(index + 1)}
            className={`${arrowClass} right-3`}
          >
            <Icon name="chevronRight" className="size-5" />
          </button>
          <span className="absolute top-3 right-3 z-10 rounded-full bg-black/45 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
            {index + 1} / {slides.length}
          </span>
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                aria-label={`Show image ${i + 1} of ${slides.length} for ${project.title}`}
                aria-current={i === index}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full shadow transition-all ${
                  i === index ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
