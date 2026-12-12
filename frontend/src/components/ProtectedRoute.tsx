import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Navbar } from './Navbar'

/** Layout for logged-in pages; sends visitors to the login page first. */
export function ProtectedLayout() {
  const { user, loading, loggedOut } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="grid min-h-screen place-items-center text-slate-500">Loading…</div>
  }
  if (!user) {
    // Remember the page only for visitors sent here to log in, not after a deliberate logout.
    return <Navigate to="/login" replace state={loggedOut ? undefined : { from: location.pathname }} />
  }
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
