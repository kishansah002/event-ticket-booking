import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BookingDialog } from './BookingDialog'
import { ApiError } from '../api/client'
import { makeEvent } from '../test/fixtures'

const total = () => screen.getByTestId('booking-total')
const seatButton = (n: number) => screen.getByRole('button', { name: `${n} ${n === 1 ? 'seat' : 'seats'}` })

describe('BookingDialog (seat count picker)', () => {
  it('asks how many seats, starting with one selected', () => {
    render(<BookingDialog event={makeEvent({ price: 25 })} onConfirm={vi.fn()} onClose={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'How many seats?' })).toBeInTheDocument()
    expect(seatButton(1)).toHaveAttribute('aria-pressed', 'true')
    expect(total()).toHaveTextContent('₹25')
  })

  it('updates the selection and total when another number is picked', async () => {
    render(<BookingDialog event={makeEvent({ price: 25 })} onConfirm={vi.fn()} onClose={vi.fn()} />)

    await userEvent.click(seatButton(3))

    expect(seatButton(3)).toHaveAttribute('aria-pressed', 'true')
    expect(seatButton(1)).toHaveAttribute('aria-pressed', 'false')
    expect(total()).toHaveTextContent('₹75')
  })

  it('offers at most 10 seats per booking', () => {
    render(<BookingDialog event={makeEvent({ seatsAvailable: 500 })} onConfirm={vi.fn()} onClose={vi.fn()} />)

    expect(seatButton(10)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '11 seats' })).not.toBeInTheDocument()
  })

  it('never offers more seats than are available', () => {
    render(<BookingDialog event={makeEvent({ seatsAvailable: 2 })} onConfirm={vi.fn()} onClose={vi.fn()} />)

    expect(seatButton(2)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '3 seats' })).not.toBeInTheDocument()
    expect(screen.getByText('Only 2 seats left')).toBeInTheDocument()
  })

  it('proceeds to checkout with the chosen number of seats', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined)
    render(<BookingDialog event={makeEvent({ price: 25 })} onConfirm={onConfirm} onClose={vi.fn()} />)

    await userEvent.click(seatButton(2))
    await userEvent.click(screen.getByRole('button', { name: /proceed with 2 seats/i }))

    expect(onConfirm).toHaveBeenCalledWith(2)
  })

  it('shows the server error and stays open if it cannot continue', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new ApiError(400, 'Only 1 seat is available for this event'))
    const onClose = vi.fn()
    render(<BookingDialog event={makeEvent()} onConfirm={onConfirm} onClose={onClose} />)

    await userEvent.click(screen.getByRole('button', { name: /proceed with 1 seat/i }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Only 1 seat is available for this event'))
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /proceed with 1 seat/i })).toBeEnabled()
  })

  it('closes on Cancel', async () => {
    const onClose = vi.fn()
    render(<BookingDialog event={makeEvent()} onConfirm={vi.fn()} onClose={onClose} />)

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onClose).toHaveBeenCalled()
  })
})
