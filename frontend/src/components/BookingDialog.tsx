import { useState, type FormEvent } from 'react'
import type { EventItem } from '../api/types'
import { maxTicketsPerBooking } from '../lib/eventRules'
import { formatEventDate, formatPrice, seatsLabel } from '../lib/format'
import { MinusIcon, PlusIcon } from './ui/Icons'
import { Modal } from './ui/Modal'
import { btn } from './ui/styles'

interface BookingDialogProps {
  event: EventItem
  /** Performs the booking; reject with an Error to show its message. */
  onConfirm: (tickets: number) => Promise<void>
  onClose: () => void
}

export function BookingDialog({ event, onConfirm, onClose }: BookingDialogProps) {
  const [tickets, setTickets] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const max = maxTicketsPerBooking(event)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onConfirm(tickets)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <Modal title={`Book tickets: ${event.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-medium text-slate-900">{event.venue}</p>
          <p>{formatEventDate(event.dateTime)}</p>
          <p className="mt-1">
            {formatPrice(event.price)} per ticket · <span className="font-medium text-amber-700">{seatsLabel(event.seatsAvailable)}</span>
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <label htmlFor="ticket-count" className="text-sm font-medium text-slate-700">Tickets</label>
          <div className="flex items-center gap-2">
            <button type="button" className={`${btn.secondary} size-10 !p-0`} onClick={() => setTickets((t) => t - 1)} disabled={tickets <= 1 || submitting} aria-label="Remove a ticket">
              <MinusIcon />
            </button>
            <input
              id="ticket-count"
              aria-label="Number of tickets"
              readOnly
              value={String(tickets)}
              className="w-12 rounded-lg border-0 bg-transparent text-center text-xl font-bold text-slate-900 focus:outline-none"
            />
            <button type="button" className={`${btn.secondary} size-10 !p-0`} onClick={() => setTickets((t) => t + 1)} disabled={tickets >= max || submitting} aria-label="Add a ticket">
              <PlusIcon />
            </button>
          </div>
        </div>
        {max < event.seatsAvailable && <p className="mt-2 text-right text-xs text-slate-400">Up to {max} tickets per booking</p>}

        <div className="mt-6 flex items-baseline justify-between border-t border-slate-200 pt-4">
          <span className="text-sm text-slate-500">Total</span>
          <span data-testid="booking-total" className="text-2xl font-extrabold text-slate-900">{formatPrice(event.price * tickets)}</span>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" className={btn.primary} disabled={submitting}>
            {submitting ? 'Booking…' : `Confirm booking (${tickets} ${tickets === 1 ? 'ticket' : 'tickets'})`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
