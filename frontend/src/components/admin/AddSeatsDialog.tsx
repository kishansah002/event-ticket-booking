import { useState, type FormEvent } from 'react'
import type { EventItem } from '../../api/types'
import { Modal } from '../ui/Modal'
import { btn, input, label } from '../ui/styles'

interface AddSeatsDialogProps {
  event: EventItem
  onSubmit: (seats: number) => Promise<void>
  onClose: () => void
}

export function AddSeatsDialog({ event, onSubmit, onClose }: AddSeatsDialogProps) {
  const [seats, setSeats] = useState('50')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const count = Number(seats)
  const valid = Number.isInteger(count) && count >= 1

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!valid) return setError('Enter a whole number of at least 1')
    setBusy(true)
    setError(null)
    try {
      await onSubmit(count)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add seats')
      setBusy(false)
    }
  }

  return (
    <Modal title={`Add seats: ${event.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <p className="text-sm text-slate-600">Currently <strong>{event.seatsAvailable}</strong> seats available.</p>
        <div className="mt-4">
          <label htmlFor="add-seats" className={label}>Seats to add</label>
          <input id="add-seats" type="number" min="1" step="1" className={input} value={seats} onChange={(e) => setSeats(e.target.value)} autoFocus />
        </div>
        {valid && <p className="mt-2 text-sm text-slate-500">New total: <strong>{event.seatsAvailable + count}</strong></p>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" className={btn.primary} disabled={busy}>{busy ? 'Adding…' : 'Add seats'}</button>
        </div>
      </form>
    </Modal>
  )
}
