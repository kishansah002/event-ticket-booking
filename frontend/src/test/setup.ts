import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

// jsdom has no scrolling; pages call scrollTo on navigation and after payment.
window.scrollTo = (() => {}) as typeof window.scrollTo
