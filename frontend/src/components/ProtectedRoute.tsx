import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { EventDialogsProvider } from '../context/EventDialogsContext'
import { Header, Logo } from './layout/Header'

/** Layout for logged-in pages; sends visitors to the login page first. */
export function ProtectedLayout() {
  const { user, loading, loggedOut } = useAuth()
  const location = useLocation()
  // Start each new page at the top (filter changes on the same page keep their place).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  if (loading) {
    return <div className="grid min-h-screen place-items-center text-slate-500">Loading…</div>
  }
  if (!user) {
    // Remember the page only for visitors sent here to log in, not after a deliberate logout.
    return <Navigate to="/login" replace state={loggedOut ? undefined : { from: location.pathname + location.search }} />
  }
  return (
    <EventDialogsProvider>
      <div className="flex min-h-screen flex-col bg-slate-100">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="mt-16 bg-slate-800 py-8 text-sm text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
            <Logo />
            <p>Concerts · Conferences · Sports · Theatre · Comedy · Festivals</p>
            <p>© {new Date().getFullYear()} Seatwise</p>
          </div>
        </footer>
      </div>
    </EventDialogsProvider>
  )
}
