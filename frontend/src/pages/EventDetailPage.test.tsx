import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { api } from '../api/client'
import { makeEvent } from '../test/fixtures'
import { EventDetailPage } from './EventDetailPage'

vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/client')>()
  return { ...actual, api: { getEvent: vi.fn() } }
})
vi.mock('../context/EventDialogsContext', () => ({
  useEventDialogs: () => ({ openBook: vi.fn(), adminActions: undefined, version: 0 }),
}))

const getEvent = vi.mocked(api.getEvent)

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/events/evt-1']}>
      <Routes>
        <Route path="/events/:id" element={<EventDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )

describe('EventDetailPage', () => {
  it('credits the poster photo with a safe link to its source', async () => {
    getEvent.mockResolvedValue(
      makeEvent({
        imageUrl: '/api/events/evt-1/image?v=1',
        imageCredit: 'Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons',
        imageCreditUrl: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
      }),
    )
    renderPage()

    const link = await screen.findByRole('link', { name: /Photo: Jane Doe, CC BY-SA 4\.0, via Wikimedia Commons/ })
    expect(link).toHaveAttribute('href', 'https://commons.wikimedia.org/wiki/File:Example.jpg')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('shows a past show as ended, without booking or a price', async () => {
    getEvent.mockResolvedValue(makeEvent({ dateTime: '2024-03-16T13:30:00Z', price: 0, seatsAvailable: 0 }))
    renderPage()

    expect(await screen.findByRole('button', { name: 'Event ended' })).toBeDisabled()
    expect(screen.queryByText('Tickets from')).not.toBeInTheDocument()
    expect(screen.queryByText('Price per seat')).not.toBeInTheDocument()
    expect(screen.getByText(/This event took place on/)).toBeInTheDocument()
  })
})
