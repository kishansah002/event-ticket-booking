import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { EventFilters as Filters, EventInput, EventItem } from '../api/types'
import { AddSeatsDialog } from '../components/admin/AddSeatsDialog'
import { ConfirmDialog } from '../components/admin/ConfirmDialog'
import { EventFormDialog } from '../components/admin/EventFormDialog'
import { BookingDialog } from '../components/BookingDialog'
import { EventCard, type EventAdminActions } from '../components/EventCard'
import { EventFilters, emptyFilters, hasActiveFilters } from '../components/EventFilters'
import { PlusIcon } from '../components/ui/Icons'
import { btn } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { toApiFilters } from '../lib/filters'
import { useDebouncedValue } from '../lib/useDebouncedValue'

/** Which dialog (if any) is open, and for which event. */
type DialogState =
  | { kind: 'none' }
  | { kind: 'book'; event: EventItem }
  | { kind: 'create' }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'addSeats'; event: EventItem }
  | { kind: 'delete'; event: EventItem }

export function EventsPage() {
  const { user, isAdmin } = useAuth()
  const toast = useToast()
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const debouncedFilters = useDebouncedValue(filters)
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState<DialogState>({ kind: 'none' })
  const closeDialog = useCallback(() => setDialog({ kind: 'none' }), [])

  const load = useCallback(async (f: Filters) => {
    setLoading(true)
    setError(null)
    try {
      setEvents(hasActiveFilters(f) ? await api.searchEvents(toApiFilters(f)) : await api.listEvents())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load(debouncedFilters)
  }, [debouncedFilters, load])

  /** Replaces one event in the list after an admin change or a booking. */
  const replaceEvent = (updated: EventItem) => setEvents((list) => list.map((e) => (e.id === updated.id ? updated : e)))

  async function handleBook(event: EventItem, tickets: number) {
    const booking = await api.bookTickets(event.id, tickets)
    replaceEvent({ ...event, seatsAvailable: event.seatsAvailable - booking.tickets })
    closeDialog()
    toast(`Booked ${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'} for ${event.name}`)
  }

  async function handleCreate(input: EventInput) {
    const created = await api.createEvent(input)
    closeDialog()
    toast(`Created ${created.name}`)
    await load(debouncedFilters)
  }

  async function handleUpdate(event: EventItem, input: Partial<EventInput>) {
    replaceEvent(await api.updateEvent(event.id, input))
    closeDialog()
    toast(`Saved changes to ${event.name}`)
  }

  async function handleAddSeats(event: EventItem, seats: number) {
    replaceEvent(await api.addSeats(event.id, seats))
    closeDialog()
    toast(`Added ${seats} seats to ${event.name}`)
  }

  async function handleDelete(event: EventItem) {
    await api.deleteEvent(event.id)
    setEvents((list) => list.filter((e) => e.id !== event.id))
    closeDialog()
    toast(`Deleted ${event.name}`)
  }

  const adminActions: EventAdminActions | undefined = isAdmin
    ? {
        onEdit: (event) => setDialog({ kind: 'edit', event }),
        onAddSeats: (event) => setDialog({ kind: 'addSeats', event }),
        onDelete: (event) => setDialog({ kind: 'delete', event }),
      }
    : undefined

  return (
    <>
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-10 text-white sm:px-10">
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-100">Hi {user?.name.split(' ')[0]} 👋</p>
            <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">What's on next?</h1>
            <p className="mt-2 max-w-lg text-indigo-100">Browse upcoming events and grab your seats before they're gone.</p>
          </div>
          {isAdmin && (
            <button type="button" className={`${btn.secondary} !border-white/30 !bg-white/15 !text-white hover:!bg-white/25`} onClick={() => setDialog({ kind: 'create' })}>
              <PlusIcon /> New event
            </button>
          )}
        </div>
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 right-40 size-48 rounded-full bg-white/10" />
      </section>

      <EventFilters value={filters} onChange={setFilters} />

      <div className="mb-4 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">
          {hasActiveFilters(filters) ? 'Search results' : 'Upcoming events'}
          {!loading && <span className="ml-2 text-sm font-medium text-slate-400">{events.length}</span>}
        </h2>
        {hasActiveFilters(filters) && (
          <button type="button" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500" onClick={() => setFilters(emptyFilters)}>
            Clear filters
          </button>
        )}
      </div>

      {error ? (
        <div role="alert" className="rounded-3xl bg-rose-50 p-8 text-center">
          <p className="font-semibold text-rose-700">{error}</p>
          <button type="button" className={`${btn.secondary} mt-4`} onClick={() => load(debouncedFilters)}>Try again</button>
        </div>
      ) : loading && events.length === 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading events">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-3xl bg-white ring-1 ring-slate-200" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-slate-200">
          <p className="text-4xl" aria-hidden="true">🎟️</p>
          <p className="mt-3 font-semibold text-slate-900">No events found</p>
          <p className="mt-1 text-sm text-slate-500">
            {hasActiveFilters(filters) ? 'Try different filters.' : isAdmin ? 'Create the first event to get started.' : 'Check back soon for new events.'}
          </p>
        </div>
      ) : (
        <div className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={(e) => setDialog({ kind: 'book', event: e })} adminActions={adminActions} />
          ))}
        </div>
      )}

      <p className="mt-10 text-center text-sm text-slate-400">
        Looking for your tickets? <Link to="/bookings" className="font-semibold text-indigo-600 hover:text-indigo-500">See My Bookings</Link>
      </p>

      {dialog.kind === 'book' && (
        <BookingDialog event={dialog.event} onClose={closeDialog} onConfirm={(tickets) => handleBook(dialog.event, tickets)} />
      )}
      {dialog.kind === 'create' && <EventFormDialog onClose={closeDialog} onSubmit={handleCreate} />}
      {dialog.kind === 'edit' && (
        <EventFormDialog event={dialog.event} onClose={closeDialog} onSubmit={(input) => handleUpdate(dialog.event, input)} />
      )}
      {dialog.kind === 'addSeats' && (
        <AddSeatsDialog event={dialog.event} onClose={closeDialog} onSubmit={(seats) => handleAddSeats(dialog.event, seats)} />
      )}
      {dialog.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.event.name}?`}
          message="This removes the event for everyone. Any confirmed bookings will be marked as cancelled."
          confirmLabel="Delete event"
          onClose={closeDialog}
          onConfirm={() => handleDelete(dialog.event)}
        />
      )}
    </>
  )
}
