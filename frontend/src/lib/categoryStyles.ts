import type { EventCategory } from '../api/types'

/** Poster artwork per category: a gradient, a motif emoji and a label colour. */
export const categoryStyles: Record<EventCategory, { poster: string; chip: string; emoji: string; label: string }> = {
  concert: { poster: 'from-fuchsia-600 via-purple-700 to-indigo-900', chip: 'bg-fuchsia-100 text-fuchsia-800', emoji: '🎸', label: 'Concerts' },
  conference: { poster: 'from-sky-500 via-blue-700 to-slate-900', chip: 'bg-sky-100 text-sky-800', emoji: '🎤', label: 'Conferences' },
  sports: { poster: 'from-emerald-500 via-teal-700 to-slate-900', chip: 'bg-emerald-100 text-emerald-800', emoji: '🏏', label: 'Sports' },
  theatre: { poster: 'from-rose-500 via-red-700 to-stone-900', chip: 'bg-rose-100 text-rose-800', emoji: '🎭', label: 'Theatre' },
  comedy: { poster: 'from-amber-400 via-orange-600 to-red-900', chip: 'bg-amber-100 text-amber-800', emoji: '😂', label: 'Comedy' },
  festival: { poster: 'from-violet-500 via-purple-700 to-fuchsia-900', chip: 'bg-violet-100 text-violet-800', emoji: '🎪', label: 'Festivals' },
  other: { poster: 'from-slate-500 via-slate-700 to-slate-900', chip: 'bg-slate-200 text-slate-800', emoji: '✨', label: 'Other' },
}
