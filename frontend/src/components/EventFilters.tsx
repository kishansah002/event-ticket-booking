import { EVENT_CATEGORIES, type EventFilters as Filters } from '../api/types'
import { SearchIcon } from './ui/Icons'
import { input, label } from './ui/styles'

interface EventFiltersProps {
  value: Filters
  onChange: (next: Filters) => void
}

export const emptyFilters: Filters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }

export const hasActiveFilters = (f: Filters) => Object.values(f).some((v) => v !== undefined && v !== '')

/** Search box plus category chips and an expandable panel of detailed filters. */
export function EventFilters({ value, onChange }: EventFiltersProps) {
  const set = (key: keyof Filters) => (e: { target: { value: string } }) => onChange({ ...value, [key]: e.target.value })
  const detailCount = (['venue', 'from', 'to', 'minPrice', 'maxPrice'] as const).filter((k) => value[k]).length

  return (
    <div className="space-y-4">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          aria-label="Search events by name"
          placeholder="Search events by name…"
          className={`${input} !rounded-2xl !py-3.5 pl-11 text-base`}
          value={value.name ?? ''}
          onChange={set('name')}
        />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {(['', ...EVENT_CATEGORIES] as const).map((cat) => {
          const active = (value.category ?? '') === cat
          return (
            <button
              key={cat || 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...value, category: cat })}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold capitalize transition ${active ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'}`}
            >
              {cat || 'All'}
            </button>
          )
        })}
      </div>

      <details className="group rounded-2xl bg-white ring-1 ring-slate-200">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-slate-700">
          <span>More filters {detailCount > 0 && <span className="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">{detailCount}</span>}</span>
          <span className="text-slate-400 transition group-open:rotate-180">▾</span>
        </summary>
        <div className="grid gap-4 border-t border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <label htmlFor="f-venue" className={label}>Venue</label>
            <input id="f-venue" className={input} placeholder="Any venue" value={value.venue ?? ''} onChange={set('venue')} />
          </div>
          <div>
            <label htmlFor="f-from" className={label}>From date</label>
            <input id="f-from" type="date" className={input} value={value.from ?? ''} onChange={set('from')} />
          </div>
          <div>
            <label htmlFor="f-to" className={label}>To date</label>
            <input id="f-to" type="date" className={input} value={value.to ?? ''} min={value.from || undefined} onChange={set('to')} />
          </div>
          <div>
            <label htmlFor="f-min" className={label}>Min price (₹)</label>
            <input id="f-min" type="number" min="0" step="1" className={input} placeholder="0" value={value.minPrice ?? ''} onChange={set('minPrice')} />
          </div>
          <div>
            <label htmlFor="f-max" className={label}>Max price (₹)</label>
            <input id="f-max" type="number" min="0" step="1" className={input} placeholder="Any" value={value.maxPrice ?? ''} onChange={set('maxPrice')} />
          </div>
        </div>
      </details>
    </div>
  )
}
