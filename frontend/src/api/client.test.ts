import { api, ApiError, tokenStore } from './client'

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('api client', () => {
  afterEach(() => vi.restoreAllMocks())

  it('sends the stored token as a Bearer header', async () => {
    tokenStore.set('abc123')
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(200, { events: [] }))

    await api.listEvents()

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/events')
    expect((init!.headers as Record<string, string>).Authorization).toBe('Bearer abc123')
  })

  it('leaves out empty search filters', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(200, { events: [] }))

    await api.searchEvents({ name: 'rock', venue: '', category: '', minPrice: '10' })

    expect(fetchMock.mock.calls[0][0]).toBe('/api/events/search?name=rock&minPrice=10')
  })

  it('turns error responses into ApiError with the server message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(400, { error: 'This event is sold out' }))

    await expect(api.bookTickets('e1', 2)).rejects.toEqual(new ApiError(400, 'This event is sold out'))
  })

  it('shows the first field message for validation errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(400, { error: 'Validation failed', details: [{ field: 'email', message: 'Enter a valid email address' }] }),
    )

    const error = await api.register({ name: 'A', email: 'x', password: 'secret1' }).catch((e) => e)

    expect(error.message).toBe('Enter a valid email address')
    expect(error.fieldErrors).toEqual([{ field: 'email', message: 'Enter a valid email address' }])
  })

  it('explains when the server cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(api.listEvents()).rejects.toThrow('Cannot reach the server')
  })
})
