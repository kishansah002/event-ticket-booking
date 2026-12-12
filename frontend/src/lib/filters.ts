import type { EventFilters } from '../api/types'

/**
 * Converts the form's date inputs (YYYY-MM-DD, local time) into an inclusive
 * ISO range: `from` at the start of the day, `to` at the very end of the day.
 */
export function toApiFilters(filters: EventFilters): EventFilters {
  const { from, to, ...rest } = filters
  return {
    ...rest,
    name: rest.name?.trim(),
    venue: rest.venue?.trim(),
    from: from ? new Date(`${from}T00:00:00`).toISOString() : '',
    to: to ? new Date(`${to}T23:59:59.999`).toISOString() : '',
  }
}
