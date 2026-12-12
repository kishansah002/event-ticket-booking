import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Booking, EventItem } from '../api/types'
import { EventPoster } from '../components/EventPoster'
import { ClockIcon, PinIcon } from '../components/ui/Icons'
import { btn } from '../components/ui/styles'
import { parseTicketCount } from '../lib/checkout'
import { bookingAvailability, MAX_TICKETS_PER_BOOKING } from '../lib/eventRules'
import { formatEventDate, formatPrice } from '../lib/format'
import { PAYMENT_METHODS, processDemoPayment, type PaymentMethod } from '../lib/payment'

const seatWord = (n: number) => (n === 1 ? 'seat' : 'seats')
/** Short, readable booking reference from the database id. */
const bookingRef = (id: string) => id.slice(-6).toUpperCase()

type Stage = 'review' | 'paying' | 'done'

/** Order summary + payment method. The booking is created only once payment succeeds. */
export function CheckoutPage() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const [event, setEvent] = useState<EventItem | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('upi')
  const [stage, setStage] = useState<Stage>('review')
  const [error, setError] = useState<string | null>(null)
  const [booking, setBooking] = useState<Booking | null>(null)

  useEffect(() => {
    api.getEvent(id).then(setEvent).catch((err: Error) => setLoadError(err.message))
  }, [id])

  if (loadError) return <Notice title={loadError} eventId={id} />
  if (!event) return <div className="mx-auto mt-10 h-96 max-w-5xl animate-pulse rounded-2xl bg-slate-200" aria-label="Loading checkout" />

  if (booking) return <Confirmation booking={booking} />

  const availability = bookingAvailability(event)
  if (!availability.canBook) {
    return (
      <Notice
        title={availability.label === 'Sold out' ? 'This event is sold out' : 'This event has already started and can no longer be booked'}
        eventId={id}
      />
    )
  }

  const tickets = parseTicketCount(params.get('tickets'), event)
  if (tickets === null) {
    const max = Math.min(event.seatsAvailable, MAX_TICKETS_PER_BOOKING)
    return <Notice title={`Please choose between 1 and ${max} seats for this event.`} eventId={id} />
  }

  const total = event.price * tickets

  async function pay() {
    setStage('paying')
    setError(null)
    try {
      await processDemoPayment(method)
      setBooking(await api.bookTickets(event!.id, tickets!))
      setStage('done')
      window.scrollTo(0, 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please try again.')
      setStage('review')
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to={`/events/${event.id}`} className="text-sm font-medium text-slate-500 hover:text-rose-600">‹ Back to event</Link>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Checkout</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="space-y-6 lg:col-span-3" aria-label="Payment">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Choose a payment method</h2>
            <fieldset className="mt-4 space-y-3" disabled={stage === 'paying'}>
              <legend className="sr-only">Payment method</legend>
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition ${
                    method === m.id ? 'border-rose-500 bg-rose-50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="size-4 accent-rose-500" />
                  <span className="text-2xl" aria-hidden="true">{m.emoji}</span>
                  <span>
                    <span className="block font-semibold text-slate-900">{m.label}</span>
                    <span className="block text-sm text-slate-500">{m.hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Demo checkout: no money is charged and no payment details are asked for.
            </p>
          </div>
        </section>

        <aside className="lg:col-span-2" aria-label="Order summary">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 lg:sticky lg:top-32">
            <div className="flex gap-4 p-5">
              <div className="w-20 shrink-0 overflow-hidden rounded-lg">
                <EventPoster event={event} className="aspect-[2/3]" compact />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold leading-tight text-slate-900">{event.name}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><ClockIcon width={14} height={14} />{formatEventDate(event.dateTime)}</p>
                <p className="flex items-center gap-1.5 text-sm text-slate-500"><PinIcon width={14} height={14} />{event.venue}</p>
              </div>
            </div>

            <dl className="space-y-2 border-t-2 border-dashed border-slate-200 p-5 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Tickets</dt><dd className="font-medium text-slate-800">{tickets} {seatWord(tickets)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Price per seat</dt><dd className="font-medium text-slate-800">{formatPrice(event.price)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Convenience fee</dt><dd className="font-medium text-emerald-600">Free</dd></div>
              <div className="flex items-baseline justify-between border-t border-slate-100 pt-3">
                <dt className="font-semibold text-slate-900">Amount payable</dt>
                <dd data-testid="order-total" className="text-xl font-extrabold text-slate-900">{formatPrice(total)}</dd>
              </div>
            </dl>

            <div className="bg-slate-50 p-5">
              {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
              <button type="button" className={`${btn.primary} w-full !py-3 !text-base`} onClick={pay} disabled={stage === 'paying'}>
                {stage === 'paying' ? 'Processing payment…' : `Pay ${formatPrice(total)}`}
              </button>
              <Link to={`/events/${event.id}`} className="mt-3 block text-center text-sm text-slate-500 hover:text-rose-600">Change seats</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Confirmation({ booking }: { booking: Booking }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 text-center sm:px-6">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-600" aria-hidden="true">✓</div>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Booking confirmed</h1>
      <p className="mt-1 text-slate-500">Payment received. Enjoy the show!</p>

      <div className="mt-8 overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-200">
        <div className="bg-rose-500 px-5 py-4 text-white">
          <p className="text-lg font-bold">{booking.event.name}</p>
          <p className="text-sm text-white/85">{formatEventDate(booking.event.dateTime)} · {booking.event.venue}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4 border-b-2 border-dashed border-slate-200 p-5 text-sm">
          <div><dt className="text-slate-500">Booking ID</dt><dd className="font-mono text-base font-bold text-slate-900">{bookingRef(booking.id)}</dd></div>
          <div><dt className="text-slate-500">Seats</dt><dd className="text-base font-bold text-slate-900">{booking.tickets}</dd></div>
          <div><dt className="text-slate-500">Amount paid</dt><dd className="text-base font-bold text-slate-900">{formatPrice(booking.totalPrice)}</dd></div>
          <div><dt className="text-slate-500">Status</dt><dd className="text-base font-bold capitalize text-emerald-600">{booking.status}</dd></div>
        </dl>
        <p className="p-5 text-xs text-slate-400">You can cancel from My Bookings any time before the event starts.</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/bookings" className={btn.primary}>Go to My Bookings</Link>
        <Link to="/" className={btn.secondary}>Browse more events</Link>
      </div>
    </div>
  )
}

function Notice({ title, eventId }: { title: string; eventId: string }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl bg-white p-10 text-center shadow-sm">
      <p className="text-5xl" aria-hidden="true">🎟️</p>
      <p className="mt-4 font-semibold text-slate-900">{title}</p>
      <Link to={`/events/${eventId}`} className={`${btn.primary} mt-5`}>Back to event</Link>
    </div>
  )
}
