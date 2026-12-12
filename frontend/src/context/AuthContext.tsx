import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, setUnauthorizedHandler, tokenStore } from '../api/client'
import type { AuthResponse, User } from '../api/types'

interface AuthState {
  user: User | null
  /** True while a stored token is being checked on first load. */
  loading: boolean
  isAdmin: boolean
  /** True when the user logged out on purpose (vs. never logged in / token expired). */
  loggedOut: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => tokenStore.get() !== null)
  const [loggedOut, setLoggedOut] = useState(false)

  const logout = useCallback(() => {
    tokenStore.clear()
    setLoggedOut(true)
    setUser(null)
  }, [])

  /** Clears the session after the API rejected the token (not a deliberate logout). */
  const expireSession = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  // Restore the session from a stored token; log out if the API rejects it.
  useEffect(() => {
    setUnauthorizedHandler(expireSession)
    if (!tokenStore.get()) return
    api
      .me()
      .then(({ user }) => setUser(user))
      .catch(expireSession)
      .finally(() => setLoading(false))
  }, [expireSession])

  const startSession = useCallback(({ user, token }: AuthResponse) => {
    tokenStore.set(token)
    setLoggedOut(false)
    setUser(user)
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      isAdmin: user?.role === 'admin',
      loggedOut,
      login: async (email, password) => startSession(await api.login({ email, password })),
      register: async (name, email, password) => startSession(await api.register({ name, email, password })),
      logout,
    }),
    [user, loading, loggedOut, logout, startSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
