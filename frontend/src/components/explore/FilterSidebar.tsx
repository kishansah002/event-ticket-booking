import { useEffect, useState, type ReactNode } from 'react'
import { EVENT_CATEGORIES, type EventFilters } from '../../api/types'
import { categoryStyles } from '../../lib/categoryStyles'
import { DATE_PRESETS, datePresetRange } from '../../lib/datePresets'
import { useDebouncedValue } from '../../lib/useDebouncedValue'
import { input } from '../ui/styles'

const PRICE_PRESETS = [
  { label: 'Under ₹500', min: '', max: '500' },
  { label: '₹500 – ₹2,000', min: '500', max: '2000' },
  { label: 'Above ₹2,000', min: '2000', max: '' },
]

interface FilterSidebarProps {
  value: EventFilters
  onChange: (patch: Partial<EventFilters>) => void
  onClear: () => void
}

/** Collapsible filter sections: date, category, price and venue. */
export function FilterSidebar({ value, onChange, onClear }: FilterSidebarProps) {
  // Venue is typed freely, so it is debounced before updating the URL.
  const [venue, setVenue] = useState(value.venue ?? '')
  const debouncedVenue = useDebouncedValue(venue)
  useEffect(() => {
    setVenue(value.venue ?? '')
  }, [value.venue])
  useEffect(() => {
    if (debouncedVenue !== (value.venue ?? '')) onChange({ venue: debouncedVenue })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedVenue])

  const activePreset = DATE_PRESETS.find((p) => {
    const r = datePresetRange(p.id)
    return r.from === value.from && r.to === value.to
  })?.id

  return (
    <aside className="space-y-3" aria-label="Filters">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Filters</h2>
        <button type="button" onClick={onClear} className="text-sm font-medium text-rose-500 hover:text-rose-600">Clear all</button>
      </div>

      <Section title="Date" active={Boolean(value.from || value.to)} onClear={() => onChange({ from: '', to: '' })}>
        <div className="flex flex-wrap gap-2">
          {DATE_PRESETS.map((p) => (
            <Chip key={p.id} active={activePreset === p.id} onClick={() => onChange(activePreset === p.id ? { from: '', to: '' } : datePresetRange(p.id))}>
              {p.label}
            </Chip>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-xs text-slate-500">From
            <input type="date" className={`${input} mt-1 !py-1.5`} value={value.from ?? ''} onChange={(e) => onChange({ from: e.target.value })} />
          </label>
          <label className="text-xs text-slate-500">To
            <input type="date" className={`${input} mt-1 !py-1.5`} value={value.to ?? ''} min={value.from || undefined} onChange={(e) => onChange({ to: e.target.value })} />
          </label>
        </div>
      </Section>

      <Section title="Categories" active={Boolean(value.category)} onClear={() => onChange({ category: '' })}>
        <div className="flex flex-wrap gap-2">
          {EVENT_CATEGORIES.map((c) => (
            <Chip key={c} active={value.category === c} onClick={() => onChange({ category: value.category === c ? '' : c })}>
              {categoryStyles[c].label}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Price" active={Boolean(value.minPrice || value.maxPrice)} onClear={() => onChange({ minPrice: '', maxPrice: '' })}>
        <div className="flex flex-wrap gap-2">
          {PRICE_PRESETS.map((p) => {
            const active = (value.minPrice ?? '') === p.min && (value.maxPrice ?? '') === p.max
            return (
              <Chip key={p.label} active={active} onClick={() => onChange(active ? { minPrice: '', maxPrice: '' } : { minPrice: p.min, maxPrice: p.max })}>
                {p.label}
              </Chip>
            )
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-xs text-slate-500">Min ₹
            <input type="number" min="0" className={`${input} mt-1 !py-1.5`} value={value.minPrice ?? ''} onChange={(e) => onChange({ minPrice: e.target.value })} />
          </label>
          <label className="text-xs text-slate-500">Max ₹
            <input type="number" min="0" className={`${input} mt-1 !py-1.5`} value={value.maxPrice ?? ''} onChange={(e) => onChange({ maxPrice: e.target.value })} />
          </label>
        </div>
      </Section>

      <Section title="Venue" active={Boolean(value.venue)} onClear={() => onChange({ venue: '' })}>
        <input aria-label="Venue" className={input} placeholder="e.g. Arena, Stadium" value={venue} onChange={(e) => setVenue(e.target.value)} />
      </Section>
    </aside>
  )
}

function Section({ title, active, onClear, children }: { title: string; active: boolean; onClear: () => void; children: ReactNode }) {
  return (
    <details open className="group rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <summary className="flex cursor-pointer list-none items-center justify-between">
        <span className={`flex items-center gap-2 text-sm font-semibold ${active ? 'text-rose-600' : 'text-slate-800'}`}>
          <span className="text-slate-400 transition group-open:rotate-90">›</span>{title}
        </span>
        {active && (
          <button type="button" onClick={(e) => { e.preventDefault(); onClear() }} className="text-xs text-slate-500 hover:text-rose-600">Clear</button>
        )}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded border px-2.5 py-1 text-xs font-medium transition ${active ? 'border-rose-500 bg-rose-500 text-white' : 'border-slate-300 text-rose-500 hover:border-rose-400'}`}
    >
      {children}
    </button>
  )
}
