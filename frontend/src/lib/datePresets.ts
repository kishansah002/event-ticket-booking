export type DatePreset = 'today' | 'tomorrow' | 'weekend'

export const DATE_PRESETS: { id: DatePreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'weekend', label: 'This Weekend' },
]

/** Local YYYY-MM-DD (what <input type="date"> uses). */
export function toDateInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)

/** Turns a preset into an inclusive from/to date range in local time. */
export function datePresetRange(preset: DatePreset, now: Date = new Date()): { from: string; to: string } {
  if (preset === 'today') return { from: toDateInput(now), to: toDateInput(now) }
  if (preset === 'tomorrow') {
    const t = addDays(now, 1)
    return { from: toDateInput(t), to: toDateInput(t) }
  }
  // Weekend: from the coming Saturday (or today if already Saturday/Sunday) to Sunday.
  const day = now.getDay() // 0 = Sunday … 6 = Saturday
  if (day === 0) return { from: toDateInput(now), to: toDateInput(now) }
  const saturday = addDays(now, 6 - day)
  return { from: toDateInput(saturday), to: toDateInput(addDays(saturday, 1)) }
}
