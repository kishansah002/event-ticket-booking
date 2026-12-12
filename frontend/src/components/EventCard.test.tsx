import { screen } from '@testing-library/react'
import { renderWithRouter as render } from '../test/render'
import userEvent from '@testing-library/user-event'
import { EventCard } from './EventCard'
import { makeEvent } from '../test/fixtures'

describe('EventCard', () => {
  it('shows the key event details', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 5 })} onBook={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
    expect(screen.getByText('Riverside Arena')).toBeInTheDocument()
    expect(screen.getByText('₹25')).toBeInTheDocument()
    expect(screen.getByText('Only 5 seats left')).toBeInTheDocument()
    expect(screen.getByText('concert')).toBeInTheDocument()
  })

  it('calls onBook when Book is clicked', async () => {
    const onBook = vi.fn()
    const event = makeEvent()
    render(<EventCard event={event} onBook={onBook} />)

    await userEvent.click(screen.getByRole('button', { name: 'Book' }))

    expect(onBook).toHaveBeenCalledWith(event)
  })

  it('disables the button when the event is sold out', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} onBook={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled()
  })

  it('disables the button when the event has started', () => {
    const anHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    render(<EventCard event={makeEvent({ dateTime: anHourAgo })} onBook={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Event started' })).toBeDisabled()
  })

  it('shows a past show as ended, with its date instead of price and seats', () => {
    render(<EventCard event={makeEvent({ dateTime: '2024-03-16T13:30:00Z', price: 0, seatsAvailable: 0 })} onBook={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Event ended' })).toBeDisabled()
    expect(screen.getByText('Took place 16 Mar 2024')).toBeInTheDocument()
    expect(screen.queryByText('Free')).not.toBeInTheDocument()
    expect(screen.queryByText('Sold out')).not.toBeInTheDocument()
  })

  it('hides admin actions from normal users', () => {
    render(<EventCard event={makeEvent()} onBook={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument()
  })

  it('shows edit, add seats and delete actions to admins', async () => {
    const admin = { onEdit: vi.fn(), onAddSeats: vi.fn(), onDelete: vi.fn() }
    const event = makeEvent()
    render(<EventCard event={event} onBook={vi.fn()} adminActions={admin} />)

    await userEvent.click(screen.getByRole('button', { name: 'Edit Rock Night' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add seats to Rock Night' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete Rock Night' }))

    expect(admin.onEdit).toHaveBeenCalledWith(event)
    expect(admin.onAddSeats).toHaveBeenCalledWith(event)
    expect(admin.onDelete).toHaveBeenCalledWith(event)
  })
})
