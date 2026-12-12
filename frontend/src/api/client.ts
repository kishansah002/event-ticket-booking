import type { AuthResponse, Booking, EventFilters, EventInput, EventItem, User } from './types'

/** In development Vite proxies /api to the backend; set VITE_API_URL for other setups. */
const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const TOKEN_KEY = 'seatwise.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export interface FieldError {
  field: string
  message: string
}

/** An error response from the API, with the server's message and any field errors. */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldError[]

  constructor(status: number, message: string, fieldErrors: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** Turns an API-relative path such as an event's imageUrl into a loadable URL. */
export const apiAssetUrl = (path: string) => `${BASE_URL}${path}`

/** Called when the API says the token is no longer valid, so the app can log out. */
let onUnauthorized: () => void = () => {}
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`
  // Files (e.g. poster images) are sent as raw bytes; everything else as JSON.
  const isFile = body instanceof Blob
  if (body !== undefined) headers['Content-Type'] = isFile ? body.type || 'application/octet-stream' : 'application/json'

  let res: Response
  try {
    res = await fetch(`${BASE_URL}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFile ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?')
  }

  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized()
    const fieldErrors = Array.isArray(data.details) ? (data.details as FieldError[]) : []
    const message = fieldErrors[0]?.message && data.error === 'Validation failed' ? fieldErrors[0].message : data.error
    throw new ApiError(res.status, message ?? `Request failed (${res.status})`, fieldErrors)
  }
  return data as T
}

/** Drops empty filter values so the backend only sees filters the user set. */
function toQuery(filters: EventFilters): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

export const api = {
  register: (input: { name: string; email: string; password: string }) =>
    request<AuthResponse>('POST', '/auth/register', input),
  login: (input: { email: string; password: string }) => request<AuthResponse>('POST', '/auth/login', input),
  me: () => request<{ user: User }>('GET', '/auth/me'),

  uploadEventImage: (id: string, file: File) =>
    request<{ event: EventItem }>('PUT', `/events/${id}/image`, file).then((r) => r.event),
  removeEventImage: (id: string) => request<{ event: EventItem }>('DELETE', `/events/${id}/image`).then((r) => r.event),

  getEvent: (id: string) => request<{ event: EventItem }>('GET', `/events/${id}`).then((r) => r.event),

  listPastEvents: () => request<{ events: EventItem[] }>('GET', '/events/past').then((r) => r.events),
  listEvents: () => request<{ events: EventItem[] }>('GET', '/events').then((r) => r.events),
  searchEvents: (filters: EventFilters) =>
    request<{ events: EventItem[] }>('GET', `/events/search${toQuery(filters)}`).then((r) => r.events),
  createEvent: (input: EventInput) => request<{ event: EventItem }>('POST', '/events', input).then((r) => r.event),
  updateEvent: (id: string, input: Partial<EventInput>) =>
    request<{ event: EventItem }>('PUT', `/events/${id}`, input).then((r) => r.event),
  deleteEvent: (id: string) => request<void>('DELETE', `/events/${id}`),
  addSeats: (id: string, seats: number) =>
    request<{ event: EventItem }>('POST', `/events/${id}/add-seats`, { seats }).then((r) => r.event),

  bookTickets: (eventId: string, tickets: number) =>
    request<{ booking: Booking }>('POST', `/events/${eventId}/book`, { tickets }).then((r) => r.booking),
  myBookings: () => request<{ bookings: Booking[] }>('GET', '/bookings/me').then((r) => r.bookings),
  cancelBooking: (id: string) =>
    request<{ booking: Booking }>('POST', `/bookings/${id}/cancel`).then((r) => r.booking),
}

export type Api = typeof api
