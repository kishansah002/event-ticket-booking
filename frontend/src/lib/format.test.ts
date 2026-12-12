import { formatPrice, formatEventDate, seatsLabel } from './format'

describe('formatPrice', () => {
  it('formats amounts as currency with two decimals', () => {
    expect(formatPrice(49.5)).toBe('$49.50')
  })

  it('shows zero as Free', () => {
    expect(formatPrice(0)).toBe('Free')
  })
})

describe('formatEventDate', () => {
  it('shows weekday, date and time', () => {
    const text = formatEventDate('2027-03-10T19:30:00')
    expect(text).toMatch(/Wed/)
    expect(text).toMatch(/10 Mar 2027/)
    expect(text).toMatch(/7:30/)
  })
})

describe('seatsLabel', () => {
  it.each([
    [0, 'Sold out'],
    [1, 'Only 1 seat left'],
    [7, 'Only 7 seats left'],
    [10, 'Only 10 seats left'],
    [11, '11 seats available'],
  ])('%i seats → %s', (seats, label) => {
    expect(seatsLabel(seats)).toBe(label)
  })
})
