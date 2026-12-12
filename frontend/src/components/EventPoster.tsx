import type { EventItem } from '../api/types'
import { categoryStyles } from '../lib/categoryStyles'

interface EventPosterProps {
  event: EventItem
  className?: string
  /** Shows the date strip along the bottom edge, like a ticket-site poster. */
  showDateStrip?: boolean
  /** Small thumbnail: just the artwork and motif, no title. */
  compact?: boolean
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

/**
 * Generated poster artwork (no image uploads needed): a category gradient,
 * decorative shapes, a large motif and the event title.
 */
export function EventPoster({ event, className = '', showDateStrip = true, compact = false }: EventPosterProps) {
  const style = categoryStyles[event.category]
  return (
    <div className={`relative isolate overflow-hidden bg-gradient-to-br ${style.poster} ${className}`} aria-hidden="true">
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10" />
      <div className="absolute -bottom-16 -left-10 size-48 rounded-full bg-black/20" />
      {compact ? (
        <div className="absolute inset-0 grid place-items-center text-4xl drop-shadow-lg">{style.emoji}</div>
      ) : (
        <div className="absolute inset-x-0 top-[18%] text-center text-7xl drop-shadow-lg sm:text-8xl">{style.emoji}</div>
      )}
      {!compact && <div className="absolute inset-x-0 bottom-10 px-3 text-center">
        <p className="line-clamp-2 text-lg font-black uppercase leading-tight tracking-tight text-white drop-shadow">{event.name}</p>
      </div>}
      {showDateStrip && !compact && (
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/80 px-3 py-1.5 text-xs font-medium text-white">
          <span>{shortDate(event.dateTime)}</span>
          <span className="text-white/70">{style.label}</span>
        </div>
      )}
    </div>
  )
}
