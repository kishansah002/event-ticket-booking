/** Types mirroring the backend API's JSON responses. */

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival', 'other'] as const
export type EventCategory = (typeof EVENT_CATEGORIES)[number]

export type UserRole = 'user' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthResponse {
  user: User
  token: string
}

export interface EventItem {
  id: string
  code: string
  name: string
  venue: string
  category: EventCategory
  /** ISO date-time string */
  dateTime: string
  price: number
  seatsAvailable: number
  description: string
  /** Poster image URL (relative to the API), or null for generated artwork. */
  imageUrl?: string | null
  /** Who took the poster photo and its licence, plus a link to the source. */
  imageCredit?: string | null
  imageCreditUrl?: string | null
}

export type BookingStatus = 'confirmed' | 'cancelled'

export interface Booking {
  id: string
  event: Pick<EventItem, 'id' | 'code' | 'name' | 'venue' | 'dateTime'>
  tickets: number
  unitPrice: number
  totalPrice: number
  status: BookingStatus
  bookedAt: string
  cancelledAt: string | null
  canCancel: boolean
}

export interface EventFilters {
  name?: string
  venue?: string
  category?: EventCategory | ''
  from?: string
  to?: string
  minPrice?: string
  maxPrice?: string
}

export type EventInput = Omit<EventItem, 'id'>
