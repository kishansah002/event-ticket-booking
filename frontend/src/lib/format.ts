const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatPrice(amount: number): string {
  return amount === 0 ? 'Free' : currency.format(amount)
}

const dateTime = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

/** e.g. "Wed 10 Mar 2027, 7:30 pm" in the viewer's time zone. */
export function formatEventDate(iso: string): string {
  return dateTime.format(new Date(iso))
}

const LOW_STOCK_THRESHOLD = 10

export function seatsLabel(seats: number): string {
  if (seats <= 0) return 'Sold out'
  if (seats <= LOW_STOCK_THRESHOLD) return `Only ${seats} ${seats === 1 ? 'seat' : 'seats'} left`
  return `${seats} seats available`
}
