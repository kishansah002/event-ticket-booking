import { Link } from 'react-router-dom'
import type { EventItem } from '../api/types'
import { bookingAvailability } from '../lib/eventRules'
import { formatPrice, formatShortDate, seatsLabel } from '../lib/format'
import { EventPoster } from './EventPoster'
import { PencilIcon, SeatIcon, TrashIcon } from './ui/Icons'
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
  /** Fixed width for horizontal rows; grids let the card fill its column. */
  className?: string
}

/** Poster-style card: artwork links to the event page, details and a Book button underneath. */
export function EventCard({ event, onBook, adminActions, className = '' }: EventCardProps) {
  const availability = bookingAvailability(event)
  const ended = availability.label === 'Event ended'
  const seatsTone =
    event.seatsAvailable === 0 ? 'text-red-600' : event.seatsAvailable <= 10 ? 'text-amber-600' : 'text-slate-500'

  return (
    <article className={`group flex flex-col ${className}`}>
      <div className="relative">
        <Link to={`/events/${event.id}`} className="block overflow-hidden rounded-xl shadow-sm ring-1 ring-black/5 transition group-hover:shadow-xl">
          <EventPoster event={event} className="aspect-[2/3] transition duration-300 group-hover:scale-[1.03]" />
        </Link>
        {event.seatsAvailable > 0 && event.seatsAvailable <= 10 && availability.canBook && (
          <span className="absolute left-2 top-2 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">Filling fast</span>
        )}
        {adminActions && (
          <div className="absolute right-2 top-2 flex gap-1 rounded-lg bg-white/95 p-0.5 shadow">
            <button type="button" className={btn.icon} onClick={() => adminActions.onEdit(event)} aria-label={`Edit ${event.name}`} title="Edit">
              <PencilIcon width={15} height={15} />
            </button>
            <button type="button" className={btn.icon} onClick={() => adminActions.onAddSeats(event)} aria-label={`Add seats to ${event.name}`} title="Add seats">
              <SeatIcon width={15} height={15} />
            </button>
            <button type="button" className={`${btn.icon} hover:bg-red-50 hover:text-red-600`} onClick={() => adminActions.onDelete(event)} aria-label={`Delete ${event.name}`} title="Delete">
              <TrashIcon width={15} height={15} />
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <Link to={`/events/${event.id}`} className="hover:text-rose-600">
          <h3 className="line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-rose-600">{event.name}</h3>
        </Link>
        <p className="line-clamp-1 text-sm text-slate-500">{event.venue}</p>
        <p className="text-xs capitalize text-slate-400">{event.category}</p>
        {ended ? (
          <p className="mt-2 text-sm font-medium text-slate-500">Took place {formatShortDate(event.dateTime)}</p>
        ) : (
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-800">{formatPrice(event.price)}</span>
            <span className={`text-xs font-medium ${seatsTone}`}>{seatsLabel(event.seatsAvailable)}</span>
          </div>
        )}
        <button type="button" className={`${btn.outline} mt-2 w-full`} disabled={!availability.canBook} onClick={() => onBook(event)}>
          {availability.label}
        </button>
      </div>
    </article>
  )
}
