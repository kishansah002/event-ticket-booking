import type { EventItem } from '../api/types'
import { maxTicketsPerBooking } from './eventRules'

/** Reads the ?tickets= value; returns null unless it is a whole number from 1 to the seats on offer. */
export function parseTicketCount(raw: string | null, event: EventItem): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null
  const n = Number(raw)
  return n >= 1 && n <= maxTicketsPerBooking(event) ? n : null
}
