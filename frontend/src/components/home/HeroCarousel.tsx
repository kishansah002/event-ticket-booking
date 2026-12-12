import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { EventItem } from '../../api/types'
import { categoryStyles } from '../../lib/categoryStyles'
import { formatEventDate, formatPrice } from '../../lib/format'
import { EventPoster } from '../EventPoster'

const ROTATE_MS = 5000

/** Wide promo banners that rotate every few seconds (pauses on hover). */
export function HeroCarousel({ events }: { events: EventItem[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = events.length

  useEffect(() => {
    if (count < 2 || paused) return
    const id = setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS)
    return () => clearInterval(id)
  }, [count, paused])

  if (count === 0) return null
  const current = events[index % count]
  const style = categoryStyles[current.category]
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count)

  return (
    <section
      className="relative mx-auto max-w-7xl px-4 pt-5 sm:px-6"
      aria-roledescription="carousel"
      aria-label="Featured events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${style.poster}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.18),transparent_45%)]" />
        <div className="relative flex min-h-56 items-center gap-6 p-6 sm:min-h-72 sm:p-10">
          <div className="min-w-0 flex-1 text-white">
            <span className="inline-block rounded bg-white/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider">{style.label}</span>
            <h2 className="mt-3 line-clamp-2 text-3xl font-black leading-tight sm:text-5xl">{current.name}</h2>
            <p className="mt-2 text-sm text-white/80 sm:text-base">{formatEventDate(current.dateTime)} · {current.venue}</p>
            <div className="mt-5 flex items-center gap-4">
              <Link to={`/events/${current.id}`} className="rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow hover:bg-rose-50">
                Book now
              </Link>
              <span className="text-sm font-semibold">from {formatPrice(current.price)}</span>
            </div>
          </div>
          <Link to={`/events/${current.id}`} className="hidden w-40 shrink-0 rotate-2 overflow-hidden rounded-xl shadow-2xl ring-4 ring-white/20 transition hover:rotate-0 sm:block lg:w-48" tabIndex={-1}>
            <EventPoster event={current} className="aspect-[2/3]" />
          </Link>
        </div>

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous banner" className="absolute left-2 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-xl text-white hover:bg-black/50 sm:grid">‹</button>
            <button type="button" onClick={() => go(1)} aria-label="Next banner" className="absolute right-2 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-xl text-white hover:bg-black/50 sm:grid">›</button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {events.map((e, i) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show ${e.name}`}
                  aria-current={i === index % count}
                  className={`h-1.5 rounded-full transition-all ${i === index % count ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
