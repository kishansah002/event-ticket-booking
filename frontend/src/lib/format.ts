/** Indian rupees with Indian digit grouping, e.g. ₹1,50,000. */
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const rupeesWithPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 })

/** ₹1,499 for whole amounts, ₹49.50 when there are paise, "Free" for zero. */
export function formatPrice(amount: number): string {
  if (amount === 0) return 'Free'
  return Number.isInteger(amount) ? rupees.format(amount) : rupeesWithPaise.format(amount)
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
/** "16 Mar 2024" */
export const formatShortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export function formatEventDate(iso: string): string {
  return dateTime.format(new Date(iso))
}

const LOW_STOCK_THRESHOLD = 10

export function seatsLabel(seats: number): string {
  if (seats <= 0) return 'Sold out'
  if (seats <= LOW_STOCK_THRESHOLD) return `Only ${seats} ${seats === 1 ? 'seat' : 'seats'} left`
  return `${seats} seats available`
}
