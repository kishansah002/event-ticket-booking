import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { EVENT_CATEGORIES } from '../../api/types'
import { useAuth } from '../../context/AuthContext'
import { useEventDialogs } from '../../context/EventDialogsContext'
import { categoryStyles } from '../../lib/categoryStyles'
import { PlusIcon, SearchIcon, TicketIcon } from '../ui/Icons'

/** Brand mark: ticket icon plus the two-tone wordmark. */
export function Logo({ light = true }: { light?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-1.5" aria-label="Seatwise home">
      <span className="grid size-8 place-items-center rounded-lg bg-rose-500 text-white"><TicketIcon /></span>
      <span className={`text-xl font-black tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
        seat<span className="text-rose-500">wise</span>
      </span>
    </Link>
  )
}

/** Two-tier header: dark bar with logo, search and account; lighter strip with categories. */
export function Header() {
  const { user, isAdmin, logout } = useAuth()
  const { openCreate } = useEventDialogs()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [query, setQuery] = useState('')
  const activeCategory = location.pathname === '/explore' ? params.get('category') : null

  // Keep the box in sync with the current search when on the explore page.
  useEffect(() => {
    setQuery(location.pathname === '/explore' ? (params.get('name') ?? '') : '')
  }, [location.pathname, params])

  function search(e: FormEvent) {
    e.preventDefault()
    const next = new URLSearchParams(location.pathname === '/explore' ? params : undefined)
    if (query.trim()) next.set('name', query.trim())
    else next.delete('name')
    navigate(`/explore?${next.toString()}`)
  }

  const initial = user?.name.trim().charAt(0).toUpperCase() ?? '?'

  return (
    <header className="sticky top-0 z-40 shadow-md">
      <div className="bg-slate-800">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-6 sm:px-6">
          <Logo />
          <form onSubmit={search} className="relative min-w-0 flex-1 sm:max-w-xl" role="search">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for concerts, sports, plays and more"
              aria-label="Search events"
              className="w-full rounded-md border-0 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </form>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            {isAdmin && <span className="hidden rounded bg-amber-400 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-950 md:inline">Admin</span>}
            <div className="hidden items-center gap-2 md:flex">
              <span className="grid size-8 place-items-center rounded-full bg-rose-500 text-sm font-bold text-white" aria-hidden="true">{initial}</span>
              <span className="max-w-32 truncate text-sm text-white">Hi, {user?.name.split(' ')[0]}</span>
            </div>
            <button
              type="button"
              onClick={() => { logout(); navigate('/login', { replace: true }) }}
              className="rounded-md bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600"
            >
              Log out
            </button>
          </div>
        </div>
      </div>

      <nav className="border-b border-slate-200 bg-white" aria-label="Browse">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 [scrollbar-width:none]">
          <NavLink to="/" end className={({ isActive }) => tabClass(isActive)}>Home</NavLink>
          {EVENT_CATEGORIES.filter((c) => c !== 'other').map((c) => (
            <Link key={c} to={`/explore?category=${c}`} className={tabClass(activeCategory === c)}>
              {categoryStyles[c].label}
            </Link>
          ))}
          <NavLink to="/explore" className={() => tabClass(location.pathname === '/explore' && !activeCategory)}>All events</NavLink>
          <NavLink to="/past" className={({ isActive }) => tabClass(isActive)}>Past shows</NavLink>
          <div className="ml-auto flex shrink-0 items-center gap-1 pl-4">
            <NavLink to="/bookings" className={({ isActive }) => tabClass(isActive)}>My Bookings</NavLink>
            {isAdmin && (
              <button type="button" onClick={openCreate} className="ml-1 inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">
                <PlusIcon width={14} height={14} /> New event
              </button>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}

const tabClass = (active: boolean) =>
  `shrink-0 border-b-2 px-3 py-2.5 text-sm transition ${active ? 'border-rose-500 font-semibold text-rose-600' : 'border-transparent text-slate-600 hover:text-slate-900'}`
