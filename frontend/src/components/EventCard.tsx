import type { EventItem } from '../api/types'
import { categoryStyles } from '../lib/categoryStyles'
import { bookingAvailability } from '../lib/eventRules'
import { formatEventDate, formatPrice, seatsLabel } from '../lib/format'
import { ClockIcon, PencilIcon, PinIcon, SeatIcon, TrashIcon } from './ui/Icons'
import { btn } from './ui/styles'

export interface EventAdminActions {
  onEdit: (event: EventItem) => void
  onAddSeats: (event: EventItem) => void
  onDelete: (event: EventItem) => void
}

interface EventCardProps {
  event: EventItem
  onBook: (event: EventItem) => void
  /** Only passed for admins. */
  adminActions?: EventAdminActions
}

export function EventCard({ event, onBook, adminActions }: EventCardProps) {
  const style = categoryStyles[event.category]
  const availability = bookingAvailability(event)
  const date = new Date(event.dateTime)
  const seatsTone =
    event.seatsAvailable === 0 ? 'text-rose-600' : event.seatsAvailable <= 10 ? 'text-amber-600' : 'text-slate-500'

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`relative h-28 bg-gradient-to-br ${style.banner}`}>
        <span className="absolute right-4 top-3 text-4xl opacity-90 drop-shadow" aria-hidden="true">{style.emoji}</span>
        <div className="absolute -bottom-6 left-5 flex w-14 flex-col items-center rounded-2xl bg-white py-1.5 shadow-md ring-1 ring-slate-100">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600">
            {date.toLocaleString('en-GB', { month: 'short' })}
          </span>
          <span className="text-xl font-extrabold leading-none text-slate-900">{date.getDate()}</span>
        </div>
        <span className={`absolute bottom-3 right-4 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${style.chip}`}>
          {event.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-9">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold leading-snug text-slate-900">{event.name}</h3>
          <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-500">{event.code}</span>
        </div>

        <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
          <li className="flex items-center gap-2"><PinIcon className="shrink-0 text-slate-400" /><span>{event.venue}</span></li>
          <li className="flex items-center gap-2"><ClockIcon className="shrink-0 text-slate-400" /><span>{formatEventDate(event.dateTime)}</span></li>
          <li className={`flex items-center gap-2 font-medium ${seatsTone}`}><SeatIcon className="shrink-0" /><span>{seatsLabel(event.seatsAvailable)}</span></li>
        </ul>

        {event.description && <p className="mt-3 line-clamp-2 text-sm text-slate-500">{event.description}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div>
            <span className="block text-xs text-slate-400">per ticket</span>
            <span className="text-xl font-extrabold text-slate-900">{formatPrice(event.price)}</span>
          </div>
          <button type="button" className={`${btn.primary} min-w-28`} disabled={!availability.canBook} onClick={() => onBook(event)}>
            {availability.label}
          </button>
        </div>

        {adminActions && (
          <div className="mt-4 flex items-center justify-end gap-1 border-t border-slate-100 pt-3">
            <span className="mr-auto text-xs font-semibold uppercase tracking-wide text-slate-400">Admin</span>
            <button type="button" className={btn.icon} onClick={() => adminActions.onEdit(event)} aria-label={`Edit ${event.name}`} title="Edit">
              <PencilIcon />
            </button>
            <button type="button" className={btn.icon} onClick={() => adminActions.onAddSeats(event)} aria-label={`Add seats to ${event.name}`} title="Add seats">
              <SeatIcon />
            </button>
            <button type="button" className={`${btn.icon} hover:bg-rose-50 hover:text-rose-600`} onClick={() => adminActions.onDelete(event)} aria-label={`Delete ${event.name}`} title="Delete">
              <TrashIcon />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
