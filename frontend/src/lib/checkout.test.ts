import { parseTicketCount } from './checkout'
import { makeEvent } from '../test/fixtures'

describe('parseTicketCount', () => {
  const event = makeEvent({ seatsAvailable: 4 })

  it('accepts a whole number between 1 and the seats on offer', () => {
    expect(parseTicketCount('1', event)).toBe(1)
    expect(parseTicketCount('4', event)).toBe(4)
  })

  it.each([null, '', '0', '-2', '2.5', 'abc', '5'])('rejects %s', (raw) => {
    expect(parseTicketCount(raw, event)).toBeNull()
  })

  it('never allows more than the per-booking limit', () => {
    expect(parseTicketCount('11', makeEvent({ seatsAvailable: 500 }))).toBeNull()
    expect(parseTicketCount('10', makeEvent({ seatsAvailable: 500 }))).toBe(10)
  })
})
