export type PaymentMethod = 'upi' | 'card' | 'netbanking'

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; hint: string; emoji: string }[] = [
  { id: 'upi', label: 'UPI', hint: 'Google Pay, PhonePe, Paytm and other UPI apps', emoji: '📱' },
  { id: 'card', label: 'Debit / Credit Card', hint: 'Visa, Mastercard, RuPay', emoji: '💳' },
  { id: 'netbanking', label: 'Net Banking', hint: 'All major Indian banks', emoji: '🏦' },
]

/**
 * Stand-in for a payment gateway. No payment details are collected and no
 * money moves; it only pauses briefly so the flow feels like a real checkout.
 * Swap this for a real gateway (e.g. Razorpay) integration later.
 */
export function processDemoPayment(_method: PaymentMethod, delayMs = 1200): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs))
}
