import { useState, type FormEvent } from 'react'
import type { EventItem } from '../api/types'
import { maxTicketsPerBooking } from '../lib/eventRules'
import { formatEventDate, formatPrice, seatsLabel } from '../lib/format'
import { Modal } from './ui/Modal'
import { btn } from './ui/styles'

interface BookingDialogProps {
  event: EventItem
  /** Moves on to checkout; reject with an Error to show its message. */
  onConfirm: (tickets: number) => Promise<void>
  onClose: () => void
}

const seatWord = (n: number) => (n === 1 ? 'seat' : 'seats')

/** "How many seats?" picker: one button per seat count, then a total and a Book button. */
export function BookingDialog({ event, onConfirm, onClose }: BookingDialogProps) {
  const [tickets, setTickets] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const max = maxTicketsPerBooking(event)
  const lowStock = event.seatsAvailable <= 10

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
    <Modal title={event.name} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <p className="-mt-3 text-sm text-slate-500">{event.venue} · {formatEventDate(event.dateTime)}</p>

        <div className="mt-6 text-center">
          <h3 className="text-xl font-bold text-slate-900">How many seats?</h3>
          <div className="my-5 flex h-16 items-end justify-center gap-1 text-4xl" aria-hidden="true">
            {Array.from({ length: Math.min(tickets, 5) }, (_, i) => <span key={i}>🎟️</span>)}
            {tickets > 5 && <span className="pb-1 text-lg font-bold text-slate-400">+{tickets - 5}</span>}
          </div>

          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Number of seats">
            {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={tickets === n}
                aria-label={`${n} ${seatWord(n)}`}
                onClick={() => setTickets(n)}
                disabled={submitting}
                className={`grid size-10 place-items-center rounded-full text-sm font-semibold transition ${
                  tickets === n ? 'bg-rose-500 text-white shadow-md' : 'text-slate-700 hover:bg-rose-50 hover:text-rose-600'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          {max < event.seatsAvailable && <p className="mt-3 text-xs text-slate-400">Up to {max} seats per booking</p>}
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
          <div>
            <p className="font-semibold text-slate-900">{formatPrice(event.price)} <span className="font-normal text-slate-500">per seat</span></p>
            <p className={lowStock ? 'font-medium text-amber-600' : 'text-emerald-600'}>{seatsLabel(event.seatsAvailable)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Total</p>
            <p data-testid="booking-total" className="text-xl font-extrabold text-slate-900">{formatPrice(event.price * tickets)}</p>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <button type="button" className={`${btn.secondary} sm:flex-1`} onClick={onClose}>Cancel</button>
          <button type="submit" className={`${btn.primary} sm:flex-[2]`} disabled={submitting}>
            {submitting ? 'Please wait…' : `Proceed with ${tickets} ${seatWord(tickets)} · ${formatPrice(event.price * tickets)}`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
