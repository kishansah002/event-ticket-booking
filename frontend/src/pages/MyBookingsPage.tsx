import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Booking } from '../api/types'
import { ConfirmDialog } from '../components/admin/ConfirmDialog'
import { ClockIcon, PinIcon, TicketIcon } from '../components/ui/Icons'
import { btn } from '../components/ui/styles'
import { useToast } from '../context/ToastContext'
import { formatEventDate, formatPrice } from '../lib/format'

type Tab = 'active' | 'all'

export function MyBookingsPage() {
  const toast = useToast()
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('active')
  const [cancelling, setCancelling] = useState<Booking | null>(null)

  useEffect(() => {
    api.myBookings().then(setBookings).catch((err: Error) => setError(err.message))
  }, [])

  async function cancel(booking: Booking) {
    const updated = await api.cancelBooking(booking.id)
    setBookings((list) => list?.map((b) => (b.id === updated.id ? updated : b)) ?? null)
    setCancelling(null)
    toast(`Cancelled your booking for ${booking.event.name}`)
  }

  const visible = (bookings ?? []).filter((b) => tab === 'all' || b.canCancel)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">My Bookings</h1>
          <p className="mt-1 text-slate-500">Your tickets, past and upcoming.</p>
        </div>
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1" role="tablist" aria-label="Which bookings to show">
          {(['active', 'all'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${tab === t ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {t === 'active' ? 'Upcoming' : 'All bookings'}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="rounded-2xl bg-rose-50 p-6 text-center font-semibold text-rose-700">{error}</p>}

      {!error && bookings === null && (
        <div className="space-y-4" aria-label="Loading bookings">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-3xl bg-white ring-1 ring-slate-200" />)}
        </div>
      )}

      {bookings !== null && visible.length === 0 && (
        <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-slate-200">
          <p className="text-4xl" aria-hidden="true">🎫</p>
          <p className="mt-3 font-semibold text-slate-900">{tab === 'active' ? 'No upcoming bookings' : 'No bookings yet'}</p>
          <p className="mt-1 text-sm text-slate-500">Find something fun to do.</p>
          <Link to="/" className={`${btn.primary} mt-5`}>Browse events</Link>
        </div>
      )}

      <ul className="space-y-4">
        {visible.map((b) => (
          <li key={b.id} className={`flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 sm:flex-row ${b.status === 'cancelled' ? 'opacity-70' : ''}`}>
            <div className={`flex items-center gap-4 p-5 sm:w-28 sm:flex-col sm:justify-center sm:gap-1 sm:p-4 ${b.status === 'cancelled' ? 'bg-slate-100 text-slate-500' : 'bg-rose-500 text-white'}`}>
              <span className="text-xs font-semibold uppercase tracking-wider opacity-80">{new Date(b.event.dateTime).toLocaleDateString('en-IN', { month: 'short' })}</span>
              <span className="text-3xl font-black leading-none">{new Date(b.event.dateTime).getDate()}</span>
              <span className="text-xs opacity-80">{new Date(b.event.dateTime).toLocaleDateString('en-IN', { weekday: 'short' })}</span>
            </div>
            <div className="min-w-0 flex-1 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/events/${b.event.id}`} className="font-bold text-slate-900 hover:text-rose-600">{b.event.name}</Link>
                <StatusBadge booking={b} />
              </div>
              <div className="mt-1 flex flex-col gap-x-4 gap-y-1 text-sm text-slate-500 sm:flex-row sm:flex-wrap">
                <span className="flex items-center gap-1.5"><ClockIcon width={15} height={15} />{formatEventDate(b.event.dateTime)}</span>
                <span className="flex items-center gap-1.5"><PinIcon width={15} height={15} />{b.event.venue}</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">Booking ID <span className="font-mono">{b.id.slice(-6).toUpperCase()}</span> · booked {formatEventDate(b.bookedAt)}</p>
            </div>
            <div className="flex items-center justify-between gap-6 border-t-2 border-dashed border-slate-200 p-5 sm:flex-col sm:items-end sm:justify-center sm:border-l-2 sm:border-t-0">
              <div className="sm:text-right">
                <p className="flex items-center gap-1 text-sm text-slate-500"><TicketIcon width={15} height={15} /> {b.tickets} × {formatPrice(b.unitPrice)}</p>
                <p className="text-lg font-extrabold text-slate-900">{formatPrice(b.totalPrice)}</p>
              </div>
              {b.canCancel && (
                <button type="button" className={`${btn.outline} !py-1.5`} onClick={() => setCancelling(b)} aria-label={`Cancel booking for ${b.event.name}`}>
                  Cancel
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${cancelling.tickets} ${cancelling.tickets === 1 ? 'ticket' : 'tickets'} for ${cancelling.event.name} will be released. This can't be undone.`}
          confirmLabel="Cancel booking"
          onClose={() => setCancelling(null)}
          onConfirm={() => cancel(cancelling)}
        />
      )}
    </div>
  )
}

function StatusBadge({ booking }: { booking: Booking }) {
  if (booking.status === 'cancelled') {
    return <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Cancelled</span>
  }
  if (!booking.canCancel) {
    return <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-700">Attended</span>
  }
  return <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Confirmed</span>
}
