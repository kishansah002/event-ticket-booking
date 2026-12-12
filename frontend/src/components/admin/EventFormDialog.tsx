import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { ApiError, apiAssetUrl } from '../../api/client'
import { EVENT_CATEGORIES, type EventCategory, type EventInput, type EventItem } from '../../api/types'
import { ACCEPTED_IMAGE_TYPES, validateImageFile } from '../../lib/imageFile'
import { Modal } from '../ui/Modal'
import { btn, input, label } from '../ui/styles'

interface EventFormDialogProps {
  /** Present when editing; absent when creating. */
  event?: EventItem
  /**
   * Saves the event. `image` is a new poster File, null to remove the current
   * poster, or undefined to leave it as it is.
   */
  onSubmit: (input: EventInput, image: File | null | undefined) => Promise<void>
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
  imageCredit: string
  imageCreditUrl: string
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
    imageCredit: event?.imageCredit ?? '',
    imageCreditUrl: event?.imageCreditUrl ?? '',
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
    // Empty credit fields mean "no credit" rather than an empty string.
    imageCredit: v.imageCredit.trim() || null,
    imageCreditUrl: v.imageCreditUrl.trim() || null,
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
  const [image, setImage] = useState<File | null | undefined>(undefined)
  const [imageError, setImageError] = useState<string | null>(null)

  // What the preview shows: the newly chosen file, nothing (removed), or the event's current poster.
  const fileUrl = useMemo(() => (image ? URL.createObjectURL(image) : null), [image])
  useEffect(() => () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl)
  }, [fileUrl])
  const previewUrl = image === undefined ? (event?.imageUrl ? apiAssetUrl(event.imageUrl) : null) : fileUrl

  function chooseImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same file be picked again after removing it
    if (!file) return
    const problem = validateImageFile(file)
    setImageError(problem)
    if (!problem) setImage(file)
  }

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
      if (Object.keys(payload).length === 0 && image === undefined) return onClose()
    }

    setBusy(true)
    try {
      await onSubmit(payload as EventInput, image)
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
          <span className={label}>Poster image <span className="font-normal text-slate-400">(optional)</span></span>
          <div className="flex items-center gap-4">
            <div className="grid aspect-[2/3] w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200">
              {previewUrl ? (
                <img src={previewUrl} alt="Poster preview" className="size-full object-cover" />
              ) : (
                <span className="text-2xl text-slate-300" aria-hidden="true">🖼️</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <label htmlFor="ev-image" className={`${btn.secondary} cursor-pointer !py-2`}>
                  {previewUrl ? 'Change image' : 'Upload image'}
                </label>
                <input id="ev-image" type="file" accept={ACCEPTED_IMAGE_TYPES.join(',')} className="sr-only" onChange={chooseImage} aria-label="Poster image" />
                {previewUrl && (
                  <button type="button" className={`${btn.secondary} !py-2 text-rose-600`} onClick={() => { setImage(null); setImageError(null) }}>
                    Remove image
                  </button>
                )}
              </div>
              {imageError ? (
                <p className="mt-1.5 text-sm text-rose-600">{imageError}</p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-400">JPEG, PNG or WebP, up to 2 MB. Portrait (2:3) looks best. Without one, artwork is generated.</p>
              )}
              {image && <p className="mt-1 truncate text-xs text-slate-500">{image.name}</p>}
            </div>
          </div>
          {previewUrl && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ev-credit" className="mb-1 block text-xs font-medium text-slate-600">Photo credit <span className="font-normal text-slate-400">(optional)</span></label>
                <input id="ev-credit" className={input} value={values.imageCredit} onChange={set('imageCredit')} placeholder="Photo: Jane Doe, CC BY-SA 4.0" />
                {fieldError('imageCredit')}
              </div>
              <div>
                <label htmlFor="ev-credit-url" className="mb-1 block text-xs font-medium text-slate-600">Credit link <span className="font-normal text-slate-400">(optional)</span></label>
                <input id="ev-credit-url" type="url" className={input} value={values.imageCreditUrl} onChange={set('imageCreditUrl')} placeholder="https://…" />
                {fieldError('imageCreditUrl')}
              </div>
            </div>
          )}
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
