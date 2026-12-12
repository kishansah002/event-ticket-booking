import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Booking } from '../api/types'
import { makeEvent, pastDate } from '../test/fixtures'
import { CheckoutPage } from './CheckoutPage'

vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/client')>()
  return { ...actual, api: { getEvent: vi.fn(), bookTickets: vi.fn() } }
})
// The demo payment normally waits a moment to feel real; skip that in tests.
vi.mock('../lib/payment', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/payment')>()),
  processDemoPayment: vi.fn().mockResolvedValue(undefined),
}))

const getEvent = vi.mocked(api.getEvent)
const bookTickets = vi.mocked(api.bookTickets)

const booking: Booking = {
  id: '64f000000000000000abc123',
  event: { id: 'evt-1', code: 'ROCK-1', name: 'Rock Night', venue: 'Riverside Arena', dateTime: makeEvent().dateTime },
  tickets: 3,
  unitPrice: 25,
  totalPrice: 75,
  status: 'confirmed',
  bookedAt: new Date().toISOString(),
  cancelledAt: null,
  canCancel: true,
}

function renderCheckout(query = '?tickets=3') {
  render(
    <MemoryRouter initialEntries={[`/checkout/evt-1${query}`]}>
      <Routes>
        <Route path="/checkout/:id" element={<CheckoutPage />} />
        <Route path="/bookings" element={<p>My bookings page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('CheckoutPage', () => {
  beforeEach(() => {
    getEvent.mockResolvedValue(makeEvent({ price: 25 }))
    bookTickets.mockResolvedValue(booking)
  })

  it('shows the order summary for the chosen seats', async () => {
    renderCheckout()

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
    expect(screen.getByText('3 seats')).toBeInTheDocument()
    expect(screen.getByTestId('order-total')).toHaveTextContent('₹75')
    expect(screen.getByRole('button', { name: /pay ₹75/i })).toBeEnabled()
  })

  it('offers payment methods with UPI chosen by default', async () => {
    renderCheckout()

    expect(await screen.findByRole('radio', { name: /upi/i })).toBeChecked()
    expect(screen.getByRole('radio', { name: /card/i })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: /net banking/i })).not.toBeChecked()
  })

  it('books the seats when payment succeeds and shows the confirmation', async () => {
    renderCheckout()

    await userEvent.click(await screen.findByRole('radio', { name: /card/i }))
    await userEvent.click(screen.getByRole('button', { name: /pay ₹75/i }))

    expect(await screen.findByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument()
    expect(bookTickets).toHaveBeenCalledWith('evt-1', 3)
    expect(screen.getByText('ABC123')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: /my bookings/i }))
    expect(screen.getByText('My bookings page')).toBeInTheDocument()
  })

  it('shows why the booking failed and lets the user try again', async () => {
    bookTickets.mockRejectedValueOnce(new ApiError(400, 'Only 2 seats are available for this event'))
    renderCheckout()

    await userEvent.click(await screen.findByRole('button', { name: /pay ₹75/i }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Only 2 seats are available for this event'))
    expect(screen.getByRole('button', { name: /pay ₹75/i })).toBeEnabled()
    expect(screen.queryByRole('heading', { name: 'Booking confirmed' })).not.toBeInTheDocument()
  })

  it('refuses a ticket count that is not allowed', async () => {
    renderCheckout('?tickets=0')

    expect(await screen.findByText(/choose between 1 and 10 seats/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to event/i })).toHaveAttribute('href', '/events/evt-1')
  })

  it('refuses checkout for an event that has started', async () => {
    getEvent.mockResolvedValue(makeEvent({ dateTime: pastDate() }))
    renderCheckout()

    expect(await screen.findByText(/already started/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument()
  })
})
