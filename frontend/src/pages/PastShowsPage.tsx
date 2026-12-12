import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { EventItem } from '../api/types'
import { EventCard } from '../components/EventCard'
import { useEventDialogs } from '../context/EventDialogsContext'

/** Archive of events that have already happened (most recent first). */
export function PastShowsPage() {
  const { openBook, adminActions, version } = useEventDialogs()
  const [events, setEvents] = useState<EventItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.listPastEvents().then(setEvents).catch((err: Error) => setError(err.message))
  }, [version])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">Past shows</h1>
      <p className="mt-1 text-sm text-slate-500">Concerts, matches and festivals that have already happened.</p>

      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-6 text-center font-medium text-red-700">{error}</p>}
      {!error && events === null && (
        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5" aria-label="Loading past shows">
          {Array.from({ length: 5 }, (_, i) => <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-slate-200" />)}
        </div>
      )}
      {events?.length === 0 && <p className="mt-10 text-center text-slate-500">No past shows yet.</p>}
      {events && events.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={openBook} adminActions={adminActions} />
          ))}
        </div>
      )}
    </div>
  )
}
