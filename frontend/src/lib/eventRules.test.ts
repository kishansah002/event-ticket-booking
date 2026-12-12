import { bookingAvailability, maxTicketsPerBooking } from './eventRules'
import type { EventItem } from '../api/types'

const now = new Date('2027-03-01T12:00:00Z')
const event = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 'e1',
  code: 'ROCK-1',
  name: 'Rock Night',
  venue: 'Arena',
  category: 'concert',
  dateTime: '2027-03-10T19:00:00Z',
  price: 50,
  seatsAvailable: 20,
  description: '',
  ...overrides,
})

describe('bookingAvailability', () => {
  it('allows booking an upcoming event with seats', () => {
    expect(bookingAvailability(event(), now)).toEqual({ canBook: true, label: 'Book' })
  })

  it('blocks a sold-out event', () => {
    expect(bookingAvailability(event({ seatsAvailable: 0 }), now)).toEqual({ canBook: false, label: 'Sold out' })
  })

  it('blocks an event that has started', () => {
    expect(bookingAvailability(event({ dateTime: '2027-03-01T11:59:00Z' }), now)).toEqual({
      canBook: false,
      label: 'Event started',
    })
  })

  it('treats an event starting right now as started', () => {
    expect(bookingAvailability(event({ dateTime: now.toISOString() }), now).canBook).toBe(false)
  })

  it('reports "started" before "sold out" when both are true', () => {
    const result = bookingAvailability(event({ seatsAvailable: 0, dateTime: '2027-03-01T10:00:00Z' }), now)
    expect(result.label).toBe('Event started')
  })

  it('calls an event "ended" once it started more than 6 hours ago', () => {
    expect(bookingAvailability(event({ dateTime: '2027-03-01T06:00:00Z' }), now).label).toBe('Event started')
    expect(bookingAvailability(event({ dateTime: '2027-03-01T05:59:00Z' }), now)).toEqual({ canBook: false, label: 'Event ended' })
  })

  it('reports a past show as ended even when it has no seats left', () => {
    expect(bookingAvailability(event({ seatsAvailable: 0, dateTime: '2024-03-16T13:30:00Z' }), now).label).toBe('Event ended')
  })
})

describe('maxTicketsPerBooking', () => {
  it('is capped at 10 per booking', () => {
    expect(maxTicketsPerBooking(event({ seatsAvailable: 200 }))).toBe(10)
  })

  it('never exceeds the seats available', () => {
    expect(maxTicketsPerBooking(event({ seatsAvailable: 3 }))).toBe(3)
  })

  it('is zero when sold out', () => {
    expect(maxTicketsPerBooking(event({ seatsAvailable: 0 }))).toBe(0)
  })
})
