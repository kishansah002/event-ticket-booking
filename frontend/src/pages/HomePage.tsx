import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { EVENT_CATEGORIES, type EventItem } from '../api/types'
import { EventRow } from '../components/home/EventRow'
import { HeroCarousel } from '../components/home/HeroCarousel'
import { btn } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'
import { useEventDialogs } from '../context/EventDialogsContext'
import { categoryStyles } from '../lib/categoryStyles'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** Landing page: rotating featured banners, then rows by theme and by category. */
export function HomePage() {
  const { isAdmin } = useAuth()
  const { version, openCreate } = useEventDialogs()
  const [events, setEvents] = useState<EventItem[] | null>(null)
  const [pastShows, setPastShows] = useState<EventItem[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.listEvents().then(setEvents).catch((err: Error) => setError(err.message))
    // The archive row is a bonus: if it fails, the rest of the page still works.
    api.listPastEvents().then(setPastShows).catch(() => setPastShows([]))
  }, [version])

  if (error) {
    return <p role="alert" className="mx-auto mt-10 max-w-xl rounded-xl bg-red-50 p-6 text-center font-medium text-red-700">{error}</p>
  }
  if (events === null) {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6" aria-label="Loading events">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200 sm:h-72" />
        <div className="mt-10 flex gap-6 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="aspect-[2/3] w-40 shrink-0 animate-pulse rounded-xl bg-slate-200 sm:w-52" />)}
        </div>
      </div>
    )
  }
  if (events.length === 0) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-5xl" aria-hidden="true">🎟️</p>
        <p className="mt-4 text-lg font-semibold text-slate-900">No upcoming events yet</p>
        <p className="mt-1 text-sm text-slate-500">{isAdmin ? 'Create the first one to get started.' : 'Check back soon.'}</p>
        {isAdmin && <button type="button" className={`${btn.primary} mt-5`} onClick={openCreate}>Create event</button>}
      </div>
    )
  }

  const bookable = events.filter((e) => e.seatsAvailable > 0)
  const featured = bookable.slice(0, 5)
  const fillingFast = bookable.filter((e) => e.seatsAvailable <= 20)
  const thisWeek = events.filter((e) => new Date(e.dateTime).getTime() - Date.now() < WEEK_MS)
  const categories = EVENT_CATEGORIES.filter((c) => events.some((e) => e.category === c))

  return (
    <div>
      <HeroCarousel events={featured} />

      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6" aria-label="Browse by category">
        <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
          {categories.map((c) => (
            <Link
              key={c}
              to={`/explore?category=${c}`}
              className="flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 hover:text-rose-600 hover:ring-rose-300"
            >
              <span aria-hidden="true">{categoryStyles[c].emoji}</span> {categoryStyles[c].label}
            </Link>
          ))}
        </div>
      </section>

      <EventRow title="Recommended for you" events={events} seeAllTo="/explore" />
      <EventRow title="Filling fast 🔥" events={fillingFast} />
      <EventRow title="Happening this week" events={thisWeek} />
      {categories.map((c) => (
        <EventRow key={c} title={categoryStyles[c].label} events={events.filter((e) => e.category === c)} seeAllTo={`/explore?category=${c}`} />
      ))}
      <EventRow title="Past shows" events={pastShows} seeAllTo="/past" />
    </div>
  )
}
