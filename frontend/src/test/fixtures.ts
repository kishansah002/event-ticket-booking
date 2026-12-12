import type { EventItem } from '../api/types'

const DAY = 24 * 60 * 60 * 1000

export const makeEvent = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 'evt-1',
  code: 'ROCK-1',
  name: 'Rock Night',
  venue: 'Riverside Arena',
  category: 'concert',
  dateTime: new Date(Date.now() + 7 * DAY).toISOString(),
  price: 25,
  seatsAvailable: 40,
  description: 'Loud guitars.',
  ...overrides,
})

export const pastDate = () => new Date(Date.now() - DAY).toISOString()
