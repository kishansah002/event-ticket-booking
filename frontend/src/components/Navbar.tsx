import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { TicketIcon } from './ui/Icons'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`

export function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:px-6">
        <NavLink to="/" className="mr-2 flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
          <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-white"><TicketIcon /></span>
          <span className="hidden sm:inline">Seatwise</span>
        </NavLink>
        <NavLink to="/" end className={linkClass}>Events</NavLink>
        <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>

        <div className="ml-auto flex items-center gap-3">
          {isAdmin && <span className="hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-800 sm:inline">Admin</span>}
          <span className="hidden text-sm text-slate-600 md:inline">{user?.name}</span>
          <button
            type="button"
            onClick={() => { logout(); navigate('/login', { replace: true }) }}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            Log out
          </button>
        </div>
      </nav>
    </header>
  )
}
