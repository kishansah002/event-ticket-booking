import type { EventItem } from '../api/types'

/** Most tickets a user can pick in one booking (keeps the picker short). */
export const MAX_TICKETS_PER_BOOKING = 10

export interface BookingAvailability {
  canBook: boolean
  /** Text for the Book button. */
  label: 'Book' | 'Sold out' | 'Event started'
}

/**
 * Mirrors the backend rules so the UI can disable the Book button early.
 * The backend still enforces them; this only avoids pointless requests.
 */
export function bookingAvailability(event: EventItem, now: Date = new Date()): BookingAvailability {
  if (new Date(event.dateTime).getTime() <= now.getTime()) return { canBook: false, label: 'Event started' }
  if (event.seatsAvailable <= 0) return { canBook: false, label: 'Sold out' }
  return { canBook: true, label: 'Book' }
}

export function maxTicketsPerBooking(event: EventItem): number {
  return Math.max(0, Math.min(event.seatsAvailable, MAX_TICKETS_PER_BOOKING))
}
