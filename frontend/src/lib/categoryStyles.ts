import type { EventCategory } from '../api/types'

/** Colour treatment per category: a gradient banner and a matching chip. */
export const categoryStyles: Record<EventCategory, { banner: string; chip: string; emoji: string }> = {
  concert: { banner: 'from-fuchsia-500 to-indigo-600', chip: 'bg-fuchsia-100 text-fuchsia-800', emoji: '🎸' },
  conference: { banner: 'from-sky-500 to-blue-700', chip: 'bg-sky-100 text-sky-800', emoji: '🎤' },
  sports: { banner: 'from-emerald-500 to-teal-700', chip: 'bg-emerald-100 text-emerald-800', emoji: '🏟️' },
  theatre: { banner: 'from-rose-500 to-red-700', chip: 'bg-rose-100 text-rose-800', emoji: '🎭' },
  comedy: { banner: 'from-amber-400 to-orange-600', chip: 'bg-amber-100 text-amber-800', emoji: '😂' },
  festival: { banner: 'from-violet-500 to-purple-700', chip: 'bg-violet-100 text-violet-800', emoji: '🎪' },
  other: { banner: 'from-slate-500 to-slate-700', chip: 'bg-slate-200 text-slate-800', emoji: '✨' },
}
