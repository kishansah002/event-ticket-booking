import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError, apiAssetUrl } from '../api/client'
import type { EventItem } from '../api/types'
import { EventPoster } from '../components/EventPoster'
import { ClockIcon, PencilIcon, PinIcon, SeatIcon, TrashIcon } from '../components/ui/Icons'
import { btn } from '../components/ui/styles'
import { useEventDialogs } from '../context/EventDialogsContext'
import { categoryStyles } from '../lib/categoryStyles'
import { bookingAvailability } from '../lib/eventRules'
import { formatEventDate, formatPrice, formatShortDate, seatsLabel } from '../lib/format'

/** Event page: dark banner with poster and key facts, a big Book button, then details. */
export function EventDetailPage() {
  const { id = '' } = useParams()
  const { openBook, adminActions, version } = useEventDialogs()
  const [event, setEvent] = useState<EventItem | null>(null)
  const [error, setError] = useState<{ status: number; message: string } | null>(null)

  useEffect(() => {
    setError(null)
    api
      .getEvent(id)
      .then(setEvent)
      .catch((err: unknown) => setError({ status: err instanceof ApiError ? err.status : 0, message: (err as Error).message }))
  }, [id, version])

  if (error) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-5xl" aria-hidden="true">{error.status === 404 ? '🕵️' : '⚠️'}</p>
        <p className="mt-4 text-lg font-semibold text-slate-900">{error.status === 404 ? 'Event not found' : error.message}</p>
        <Link to="/explore" className={`${btn.primary} mt-5`}>Browse events</Link>
      </div>
    )
  }
  if (!event) {
    return <div className="h-96 animate-pulse bg-slate-800" aria-label="Loading event" />
  }

  const style = categoryStyles[event.category]
  const availability = bookingAvailability(event)
  const ended = availability.label === 'Event ended'
  // Past shows list only the date: their recorded start times are approximate.
  const when = ended ? formatShortDate(event.dateTime) : formatEventDate(event.dateTime)
  const seatsTone = event.seatsAvailable === 0 ? 'text-red-300' : event.seatsAvailable <= 10 ? 'text-amber-300' : 'text-emerald-300'

  return (
    <div>
      <section className="relative overflow-hidden bg-slate-900">
        {event.imageUrl ? (
          <img src={apiAssetUrl(event.imageUrl)} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-50 blur-2xl" aria-hidden="true" />
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-r ${style.poster} opacity-40 blur-2xl`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
          <figure className="mx-auto w-48 shrink-0 sm:mx-0 sm:w-60">
            <div className="overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10">
              <EventPoster event={event} className="aspect-[2/3]" />
            </div>
            {event.imageUrl && event.imageCredit && (
              <figcaption className="mt-2 text-[11px] leading-snug text-white/60">
                {event.imageCreditUrl ? (
                  <a href={event.imageCreditUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 hover:text-white">
                    {event.imageCredit}
                  </a>
                ) : (
                  event.imageCredit
                )}
              </figcaption>
            )}
          </figure>
          <div className="min-w-0 flex-1 text-white">
            <h1 className="text-3xl font-black leading-tight sm:text-4xl">{event.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <span className="rounded bg-white/15 px-2 py-0.5 font-medium">{style.label}</span>
              <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-xs leading-5">{event.code}</span>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-white/85 sm:text-base">
              <li className="flex items-center gap-2"><ClockIcon className="shrink-0 text-white/60" />{when}</li>
              <li className="flex items-center gap-2"><PinIcon className="shrink-0 text-white/60" />{event.venue}</li>
              {!ended && <li className={`flex items-center gap-2 font-medium ${seatsTone}`}><SeatIcon className="shrink-0" />{seatsLabel(event.seatsAvailable)}</li>}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <button type="button" className={`${btn.primary} !px-10 !py-3 !text-base`} disabled={!availability.canBook} onClick={() => openBook(event)}>
                {availability.canBook ? 'Book tickets' : availability.label}
              </button>
              {ended ? (
                <p className="text-sm text-white/70">This event took place on {formatShortDate(event.dateTime)}.</p>
              ) : (
                <div>
                  <p className="text-xs text-white/60">Tickets from</p>
                  <p className="text-xl font-bold">{formatPrice(event.price)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-900">About the event</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">
            {event.description || 'More details about this event will be announced soon.'}
          </p>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-bold text-slate-900">Event details</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                [ended ? 'Date' : 'Date & time', when],
                ['Venue', event.venue],
                ['Category', style.label],
                ...(ended
                  ? []
                  : [
                      ['Price per seat', formatPrice(event.price)],
                      ['Seats available', String(event.seatsAvailable)],
                    ]),
                ['Event code', event.code],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="text-right font-medium text-slate-800">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {adminActions && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
              <h2 className="text-sm font-bold uppercase tracking-wide text-amber-900">Admin</h2>
              <div className="mt-3 grid gap-2">
                <button type="button" className={btn.secondary} onClick={() => adminActions.onEdit(event)}><PencilIcon width={16} height={16} /> Edit event</button>
                <button type="button" className={btn.secondary} onClick={() => adminActions.onAddSeats(event)}><SeatIcon width={16} height={16} /> Add seats</button>
                <button type="button" className={btn.danger} onClick={() => adminActions.onDelete(event)}><TrashIcon width={16} height={16} /> Delete event</button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
