import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { EventCategory, EventFilters, EventItem } from '../api/types'
import { EventCard } from '../components/EventCard'
import { FilterSidebar } from '../components/explore/FilterSidebar'
import { useEventDialogs } from '../context/EventDialogsContext'
import { categoryStyles } from '../lib/categoryStyles'
import { toApiFilters } from '../lib/filters'

const FILTER_KEYS = ['name', 'venue', 'category', 'from', 'to', 'minPrice', 'maxPrice'] as const

/** Search results with a filter sidebar. Filters live in the URL, so results can be shared or bookmarked. */
export function ExplorePage() {
  const { openBook, adminActions, version } = useEventDialogs()
  const [params, setParams] = useSearchParams()
  const [events, setEvents] = useState<EventItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)

  const filters = useMemo<EventFilters>(
    () => Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) ?? ''])) as EventFilters,
    [params],
  )
  const hasFilters = FILTER_KEYS.some((k) => params.get(k))
  const queryKey = params.toString()

  useEffect(() => {
    setError(null)
    const request = hasFilters ? api.searchEvents(toApiFilters(filters)) : api.listEvents()
    request.then(setEvents).catch((err: Error) => setError(err.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, version])

  function update(patch: Partial<EventFilters>) {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, String(v))
      else next.delete(k)
    }
    setParams(next, { replace: true })
  }

  const category = filters.category as EventCategory | ''
  const heading = category ? categoryStyles[category].label : 'All events'

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="lg:w-72 lg:shrink-0">
          <button type="button" onClick={() => setShowFilters((s) => !s)} className="mb-3 w-full rounded-lg bg-white px-4 py-2.5 text-left text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 lg:hidden" aria-expanded={showFilters}>
            {showFilters ? 'Hide filters' : 'Show filters'}
          </button>
          <div className={`${showFilters ? 'block' : 'hidden'} lg:sticky lg:top-32 lg:block`}>
            <FilterSidebar value={filters} onChange={update} onClear={() => setParams({}, { replace: true })} />
          </div>
        </div>

        <section className="min-w-0 flex-1" aria-label="Results">
          <h1 className="text-2xl font-bold text-slate-900">{heading}</h1>
          {filters.name && (
            <p className="mt-1 text-sm text-slate-500">
              Results for <span className="font-semibold text-slate-800">“{filters.name}”</span>{' '}
              <button type="button" onClick={() => update({ name: '' })} className="text-rose-500 hover:underline">clear</button>
            </p>
          )}

          {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-6 text-center font-medium text-red-700">{error}</p>}

          {!error && events === null && (
            <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 xl:grid-cols-4" aria-label="Loading events">
              {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-slate-200" />)}
            </div>
          )}

          {events !== null && !error && (
            <>
              <p className="mt-1 text-sm text-slate-500">{events.length} {events.length === 1 ? 'event' : 'events'}</p>
              {events.length === 0 ? (
                <div className="mt-6 rounded-2xl bg-white p-12 text-center shadow-sm">
                  <p className="text-5xl" aria-hidden="true">🔍</p>
                  <p className="mt-4 font-semibold text-slate-900">No events match these filters</p>
                  <button type="button" onClick={() => setParams({}, { replace: true })} className="mt-3 text-sm font-medium text-rose-500 hover:underline">Clear all filters</button>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
                  {events.map((event) => (
                    <EventCard key={event.id} event={event} onBook={openBook} adminActions={adminActions} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
