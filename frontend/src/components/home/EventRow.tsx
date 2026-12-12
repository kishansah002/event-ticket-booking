import { useRef } from 'react'
import { Link } from 'react-router-dom'
import type { EventItem } from '../../api/types'
import { useEventDialogs } from '../../context/EventDialogsContext'
import { EventCard } from '../EventCard'

interface EventRowProps {
  title: string
  events: EventItem[]
  /** Link for "See all". */
  seeAllTo?: string
}

/** A titled, horizontally scrolling row of poster cards with arrow buttons on desktop. */
export function EventRow({ title, events, seeAllTo }: EventRowProps) {
  const { openBook, adminActions } = useEventDialogs()
  const scroller = useRef<HTMLDivElement>(null)
  if (events.length === 0) return null

  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6" aria-label={title}>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h2>
        {seeAllTo && <Link to={seeAllTo} className="text-sm font-medium text-rose-500 hover:text-rose-600">See all ›</Link>}
      </div>
      <div className="relative">
        <div ref={scroller} className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:none] sm:gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={openBook} adminActions={adminActions} className="w-40 shrink-0 snap-start sm:w-52" />
          ))}
        </div>
        {events.length > 4 && (
          <>
            <button type="button" onClick={() => scroll(-1)} aria-label={`Scroll ${title} left`} className="absolute -left-4 top-28 hidden size-9 place-items-center rounded-full bg-slate-800/80 text-xl text-white shadow hover:bg-slate-800 lg:grid">‹</button>
            <button type="button" onClick={() => scroll(1)} aria-label={`Scroll ${title} right`} className="absolute -right-4 top-28 hidden size-9 place-items-center rounded-full bg-slate-800/80 text-xl text-white shadow hover:bg-slate-800 lg:grid">›</button>
          </>
        )}
      </div>
    </section>
  )
}
