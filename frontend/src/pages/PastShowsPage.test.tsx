import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { api } from '../api/client'
import { makeEvent } from '../test/fixtures'
import { PastShowsPage } from './PastShowsPage'

vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/client')>()
  return { ...actual, api: { listPastEvents: vi.fn() } }
})
vi.mock('../context/EventDialogsContext', () => ({
  useEventDialogs: () => ({ openBook: vi.fn(), adminActions: undefined, version: 0 }),
}))

describe('PastShowsPage', () => {
  it('lists past shows from the archive', async () => {
    vi.mocked(api.listPastEvents).mockResolvedValue([
      makeEvent({ id: 'a', name: 'Ed Sheeran: +–=÷× Tour', dateTime: '2024-03-16T13:30:00Z' }),
      makeEvent({ id: 'b', name: 'Lollapalooza India 2024', dateTime: '2024-01-27T06:30:00Z' }),
    ])
    render(<MemoryRouter><PastShowsPage /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Past shows' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Ed Sheeran: +–=÷× Tour' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Lollapalooza India 2024' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Event ended' })).toHaveLength(2)
  })
})
