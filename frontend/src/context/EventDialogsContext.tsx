import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import type { EventInput, EventItem } from '../api/types'
import { AddSeatsDialog } from '../components/admin/AddSeatsDialog'
import { ConfirmDialog } from '../components/admin/ConfirmDialog'
import { EventFormDialog } from '../components/admin/EventFormDialog'
import { BookingDialog } from '../components/BookingDialog'
import type { EventAdminActions } from '../components/EventCard'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

type DialogState =
  | { kind: 'none' }
  | { kind: 'book'; event: EventItem }
  | { kind: 'create' }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'addSeats'; event: EventItem }
  | { kind: 'delete'; event: EventItem }

interface EventDialogs {
  openBook: (event: EventItem) => void
  openCreate: () => void
  /** Present only for admins. */
  adminActions?: EventAdminActions
  /** Increases after every booking or admin change, so pages know to reload. */
  version: number
}

const EventDialogsContext = createContext<EventDialogs | null>(null)

/**
 * Owns the booking dialog and the admin dialogs so any page (or the header)
 * can open them. Pages reload their data when `version` changes.
 */
export function EventDialogsProvider({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [dialog, setDialog] = useState<DialogState>({ kind: 'none' })
  const [version, setVersion] = useState(0)
  const close = useCallback(() => setDialog({ kind: 'none' }), [])
  const changed = useCallback(() => {
    setDialog({ kind: 'none' })
    setVersion((v) => v + 1)
  }, [])

  const value = useMemo<EventDialogs>(
    () => ({
      openBook: (event) => setDialog({ kind: 'book', event }),
      openCreate: () => setDialog({ kind: 'create' }),
      adminActions: isAdmin
        ? {
            onEdit: (event) => setDialog({ kind: 'edit', event }),
            onAddSeats: (event) => setDialog({ kind: 'addSeats', event }),
            onDelete: (event) => setDialog({ kind: 'delete', event }),
          }
        : undefined,
      version,
    }),
    [isAdmin, version],
  )

  // Seats are chosen in the dialog; the booking itself is made on the checkout page after payment.
  async function book(event: EventItem, tickets: number) {
    close()
    navigate(`/checkout/${event.id}?tickets=${tickets}`)
  }
  /** Uploads or removes the poster after the event itself is saved. */
  async function applyImage(eventId: string, image: File | null | undefined) {
    if (image) await api.uploadEventImage(eventId, image)
    else if (image === null) await api.removeEventImage(eventId)
  }
  async function create(input: EventInput, image: File | null | undefined) {
    const created = await api.createEvent(input)
    try {
      await applyImage(created.id, image)
      toast(`Created ${created.name}`)
    } catch (err) {
      // The event exists either way; say so rather than leaving the form open with a duplicate-code trap.
      toast(`Created ${created.name}, but the image could not be uploaded: ${(err as Error).message}`, 'error')
    }
    changed()
    navigate(`/events/${created.id}`)
  }
  async function update(event: EventItem, input: Partial<EventInput>, image: File | null | undefined) {
    if (Object.keys(input).length > 0) await api.updateEvent(event.id, input)
    await applyImage(event.id, image)
    changed()
    toast(`Saved changes to ${event.name}`)
  }
  async function addSeats(event: EventItem, seats: number) {
    await api.addSeats(event.id, seats)
    changed()
    toast(`Added ${seats} seats to ${event.name}`)
  }
  async function remove(event: EventItem) {
    await api.deleteEvent(event.id)
    changed()
    toast(`Deleted ${event.name}`)
    if (location.pathname === `/events/${event.id}`) navigate('/explore', { replace: true })
  }

  return (
    <EventDialogsContext.Provider value={value}>
      {children}
      {dialog.kind === 'book' && <BookingDialog event={dialog.event} onClose={close} onConfirm={(t) => book(dialog.event, t)} />}
      {dialog.kind === 'create' && <EventFormDialog onClose={close} onSubmit={create} />}
      {dialog.kind === 'edit' && <EventFormDialog event={dialog.event} onClose={close} onSubmit={(input, image) => update(dialog.event, input, image)} />}
      {dialog.kind === 'addSeats' && <AddSeatsDialog event={dialog.event} onClose={close} onSubmit={(s) => addSeats(dialog.event, s)} />}
      {dialog.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.event.name}?`}
          message="This removes the event for everyone. Any confirmed bookings will be marked as cancelled."
          confirmLabel="Delete event"
          onClose={close}
          onConfirm={() => remove(dialog.event)}
        />
      )}
    </EventDialogsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEventDialogs(): EventDialogs {
  const ctx = useContext(EventDialogsContext)
  if (!ctx) throw new Error('useEventDialogs must be used inside <EventDialogsProvider>')
  return ctx
}
