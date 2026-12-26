import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import type { Project } from '../api/types'
import { projectSlides } from '../lib/projectGallery'
import Icon from './ui/Icon'

/**
 * Slidable project thumbnails: auto-slides while on screen (pauses on hover,
 * focus, touch or drag, and for reduced-motion users), native swipe/scroll-snap
 * track, mouse drag, arrow + dot controls and keyboard support.
 * Fixed 16/9 box, so no layout shift.
 *
 * Seamless loop: a clone of the last slide sits before the first and a clone
 * of the first after the last, so wrapping (8/8 -> 1/8) keeps sliding forward
 * onto the clone, then jumps instantly to the identical real slide. No
 * reverse rewind through every slide.
 */
export default function ProjectGallery({ project }: { project: Project }) {
  const slides = projectSlides(project)
  const count = slides.length
  const loop = count > 1
  const trackRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startX: number; startScroll: number } | null>(null)
  const touching = useRef(false)
  const settleTimer = useRef<number | undefined>(undefined)
  const [index, setIndex] = useState(0)
  const indexRef = useRef(0)
  const [dragging, setDragging] = useState(false)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)

  const showIndex = (i: number) => {
    indexRef.current = i
    setIndex(i)
  }

  // Track positions: 0 = clone of last, 1..count = real slides, count+1 = clone of first.
  const positionOf = (track: HTMLDivElement) =>
    track.clientWidth > 0 ? Math.round(track.scrollLeft / track.clientWidth) : 1

  // After landing on a clone, jump instantly to the identical real slide.
  const jumpFromClone = () => {
    const track = trackRef.current
    if (!track || !loop || track.clientWidth === 0) return
    const pos = positionOf(track)
    if (pos === 0) track.scrollLeft = count * track.clientWidth
    else if (pos === count + 1) track.scrollLeft = track.clientWidth
  }

  const scheduleCloneJump = () => {
    window.clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(() => {
      if (!drag.current && !touching.current) jumpFromClone()
    }, 140)
  }

  // Start on the first real slide (position 1), and stay aligned on resize.
  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track || !loop) return
    track.scrollLeft = track.clientWidth
    const onResize = () => {
      track.scrollLeft = (indexRef.current + 1) * track.clientWidth
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [loop])

  useEffect(() => () => window.clearTimeout(settleTimer.current), [])

  // Only auto-slide cards actually on screen.
  useEffect(() => {
    const track = trackRef.current
    if (!track || !loop) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4,
    })
    observer.observe(track)
    return () => observer.disconnect()
  }, [loop])

  useEffect(() => {
    if (!loop || paused || dragging || !inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Slight per-project offset so visible cards do not all slide in sync.
    const offset = [...project.title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 5
    const timer = window.setInterval(() => {
      const track = trackRef.current
      if (!track || track.clientWidth === 0) return
      const pos = positionOf(track)
      if (pos > count) return // on the first-slide clone, jump is settling
      // From the last real slide this slides forward onto the first clone.
      track.scrollTo({ left: (pos + 1) * track.clientWidth, behavior: 'smooth' })
      showIndex(pos % count)
    }, 3500 + offset * 400)
    return () => window.clearInterval(timer)
  }, [count, loop, paused, dragging, inView, project.title])

  if (count === 0) {
    return (
      <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,var(--accent-soft),transparent_60%)]">
        <span className="grid size-16 place-items-center rounded-2xl border border-line bg-card text-accent shadow-sm transition duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100">
          <Icon name="code" className="size-8" />
        </span>
      </div>
    )
  }

  // i may be -1 or count to wrap through a clone instead of rewinding.
  const goTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({
      left: (i + 1) * track.clientWidth,
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
    showIndex(((i % count) + count) % count)
    if (reduceMotion) jumpFromClone()
  }

  // Dot/Home/End jumps between first and last also wrap forward/backward
  // through the clone rather than rewinding across every slide.
  const goToDot = (i: number) => {
    if (index === count - 1 && i === 0) goTo(count)
    else if (index === 0 && i === count - 1) goTo(-1)
    else goTo(i)
  }

  const onScroll = () => {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    const pos = positionOf(track)
    showIndex((((pos - 1) % count) + count) % count)
    if (pos === 0 || pos === count + 1) scheduleCloneJump()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') goTo(index + 1)
    else if (e.key === 'ArrowLeft') goTo(index - 1)
    else if (e.key === 'Home') goToDot(0)
    else if (e.key === 'End') goToDot(count - 1)
    else return
    e.preventDefault()
  }

  // Mouse drag-to-slide (touch already swipes natively through the scroll track).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !loop) return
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
    const track = trackRef.current
    if (track) goTo(positionOf(track) - 1) // settle on nearest slide, clone included
  }

  const rendered = loop
    ? [
        { ...slides[count - 1], key: `clone-last-${slides[count - 1].src}`, clone: true },
        ...slides.map((slide) => ({ ...slide, key: slide.src, clone: false })),
        { ...slides[0], key: `clone-first-${slides[0].src}`, clone: true },
      ]
    : slides.map((slide) => ({ ...slide, key: slide.src, clone: false }))

  const arrowClass =
    'absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/45 text-white opacity-0 backdrop-blur transition hover:bg-black/65 focus-visible:opacity-100 group-hover:opacity-100'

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
      onTouchStart={() => {
        touching.current = true
        setPaused(true)
      }}
      onTouchEnd={() => {
        touching.current = false
        setPaused(false)
        scheduleCloneJump()
      }}
    >
      <div
        ref={trackRef}
        tabIndex={loop ? 0 : undefined}
        aria-label={loop ? 'Use left and right arrow keys to slide' : undefined}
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
        {rendered.map((slide, i) => (
          <div
            key={slide.key}
            role={slide.clone ? undefined : 'group'}
            aria-roledescription={slide.clone ? undefined : 'slide'}
            aria-label={slide.clone ? undefined : `${loop ? i : i + 1} of ${count}`}
            aria-hidden={slide.clone || undefined}
            className="size-full shrink-0 snap-start"
          >
            <img
              src={slide.src}
              alt={slide.clone ? '' : slide.alt}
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

      {loop && (
        <>
          <button
            type="button"
            aria-label={`Previous image of ${project.title}`}
            onClick={() => goTo(index - 1)}
            className={`${arrowClass} left-3`}
          >
            <Icon name="chevronLeft" className="size-5" />
          </button>
          <button
            type="button"
            aria-label={`Next image of ${project.title}`}
            onClick={() => goTo(index + 1)}
            className={`${arrowClass} right-3`}
          >
            <Icon name="chevronRight" className="size-5" />
          </button>
          <span className="absolute top-3 right-3 z-10 rounded-full bg-black/45 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
            {index + 1} / {count}
          </span>
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                aria-label={`Show image ${i + 1} of ${count} for ${project.title}`}
                aria-current={i === index}
                onClick={() => goToDot(i)}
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
