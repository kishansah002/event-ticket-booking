import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { EVENT_CATEGORIES, type EventCategory, type EventInput, type EventItem } from '../../api/types'
import { Modal } from '../ui/Modal'
import { btn, input, label } from '../ui/styles'

interface EventFormDialogProps {
  /** Present when editing; absent when creating. */
  event?: EventItem
  onSubmit: (input: EventInput) => Promise<void>
  onClose: () => void
}

interface FormValues {
  code: string
  name: string
  venue: string
  category: EventCategory
  dateTime: string
  price: string
  seatsAvailable: string
  description: string
}

/** ISO string → value for <input type="datetime-local"> in the viewer's time zone. */
function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function initialValues(event?: EventItem): FormValues {
  return {
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? 'concert',
    dateTime: event ? toLocalInput(event.dateTime) : '',
    price: event ? String(event.price) : '',
    seatsAvailable: event ? String(event.seatsAvailable) : '100',
    description: event?.description ?? '',
  }
}

function toInput(v: FormValues): EventInput {
  return {
    code: v.code.trim(),
    name: v.name.trim(),
    venue: v.venue.trim(),
    category: v.category,
    dateTime: v.dateTime ? new Date(v.dateTime).toISOString() : '',
    price: v.price === '' ? NaN : Number(v.price),
    seatsAvailable: v.seatsAvailable === '' ? NaN : Number(v.seatsAvailable),
    description: v.description.trim(),
  }
}

/**
 * Create or edit an event. When editing, only changed fields are sent, so an
 * event can be renamed even if its date is already in the past.
 */
export function EventFormDialog({ event, onSubmit, onClose }: EventFormDialogProps) {
  const isEdit = Boolean(event)
  const [values, setValues] = useState<FormValues>(() => initialValues(event))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const set = (key: keyof FormValues) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)

    const full = toInput(values)
    let payload: Partial<EventInput> = full
    if (event) {
      const original = toInput(initialValues(event))
      payload = Object.fromEntries(
        (Object.keys(full) as (keyof EventInput)[]).filter((k) => full[k] !== original[k]).map((k) => [k, full[k]]),
      )
      if (Object.keys(payload).length === 0) return onClose()
    }

    setBusy(true)
    try {
      await onSubmit(payload as EventInput)
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors.length > 0) {
        setErrors(Object.fromEntries(err.fieldErrors.map((f) => [f.field, f.message])))
      } else if (err instanceof ApiError && err.status === 409) {
        setErrors({ code: err.message })
      } else {
        setFormError(err instanceof Error ? err.message : 'Could not save the event')
      }
      setBusy(false)
    }
  }

  const fieldError = (field: string) => errors[field] && <p className="mt-1.5 text-sm text-rose-600">{errors[field]}</p>

  return (
    <Modal title={isEdit ? `Edit ${event!.name}` : 'New event'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="ev-name" className={label}>Event name</label>
          <input id="ev-name" className={input} value={values.name} onChange={set('name')} placeholder="Rock Night Live" />
          {fieldError('name')}
        </div>
        <div>
          <label htmlFor="ev-code" className={label}>Event code</label>
          <input id="ev-code" className={`${input} font-mono uppercase`} value={values.code} onChange={set('code')} placeholder="ROCK-2027" />
          {errors.code ? fieldError('code') : <p className="mt-1.5 text-xs text-slate-400">Unique. Letters, numbers and dashes.</p>}
        </div>
        <div>
          <label htmlFor="ev-category" className={label}>Category</label>
          <select id="ev-category" className={`${input} capitalize`} value={values.category} onChange={set('category')}>
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {fieldError('category')}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-venue" className={label}>Venue</label>
          <input id="ev-venue" className={input} value={values.venue} onChange={set('venue')} placeholder="Riverside Arena" />
          {fieldError('venue')}
        </div>
        <div>
          <label htmlFor="ev-date" className={label}>Date and time</label>
          <input id="ev-date" type="datetime-local" className={input} value={values.dateTime} onChange={set('dateTime')} />
          {fieldError('dateTime')}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="ev-price" className={label}>Price (₹)</label>
            <input id="ev-price" type="number" min="0" step="0.01" className={input} value={values.price} onChange={set('price')} placeholder="1499" />
            {fieldError('price')}
          </div>
          <div>
            <label htmlFor="ev-seats" className={label}>Seats</label>
            <input id="ev-seats" type="number" min="0" step="1" className={input} value={values.seatsAvailable} onChange={set('seatsAvailable')} />
            {fieldError('seatsAvailable')}
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-desc" className={label}>Description <span className="font-normal text-slate-400">(optional)</span></label>
          <textarea id="ev-desc" rows={3} className={input} value={values.description} onChange={set('description')} />
        </div>

        {formError && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 sm:col-span-2">{formError}</p>}

        <div className="mt-2 flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" className={btn.primary} disabled={busy}>{busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create event'}</button>
        </div>
      </form>
    </Modal>
  )
}
