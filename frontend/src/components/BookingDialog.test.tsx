import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BookingDialog } from './BookingDialog'
import { ApiError } from '../api/client'
import { makeEvent } from '../test/fixtures'

const total = () => screen.getByTestId('booking-total')

describe('BookingDialog', () => {
  it('starts with one ticket and shows the total', () => {
    render(<BookingDialog event={makeEvent({ price: 25 })} onConfirm={vi.fn()} onClose={vi.fn()} />)

    expect(screen.getByLabelText('Number of tickets')).toHaveValue('1')
    expect(total()).toHaveTextContent('$25.00')
  })

  it('updates the total as tickets are added', async () => {
    render(<BookingDialog event={makeEvent({ price: 25 })} onConfirm={vi.fn()} onClose={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }))

    expect(screen.getByLabelText('Number of tickets')).toHaveValue('3')
    expect(total()).toHaveTextContent('$75.00')
  })

  it('does not go below 1 or above the seats available', async () => {
    render(<BookingDialog event={makeEvent({ seatsAvailable: 2 })} onConfirm={vi.fn()} onClose={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Remove a ticket' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }))
    expect(screen.getByRole('button', { name: 'Add a ticket' })).toBeDisabled()
    expect(screen.getByText('Only 2 seats left')).toBeInTheDocument()
  })

  it('confirms with the chosen number of tickets', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined)
    render(<BookingDialog event={makeEvent()} onConfirm={onConfirm} onClose={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }))
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(onConfirm).toHaveBeenCalledWith(2)
  })

  it('shows the server error and stays open if booking fails', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new ApiError(400, 'Only 1 seat is available for this event'))
    const onClose = vi.fn()
    render(<BookingDialog event={makeEvent()} onConfirm={onConfirm} onClose={onClose} />)

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Only 1 seat is available for this event'))
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /confirm booking/i })).toBeEnabled()
  })

  it('closes on Cancel', async () => {
    const onClose = vi.fn()
    render(<BookingDialog event={makeEvent()} onConfirm={vi.fn()} onClose={onClose} />)

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onClose).toHaveBeenCalled()
  })
})
