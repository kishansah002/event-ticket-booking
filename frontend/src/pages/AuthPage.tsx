import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { TicketIcon } from '../components/ui/Icons'
import { btn, input, label } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'

interface AuthPageProps {
  mode: 'login' | 'register'
}

/** Login and registration share one page with a split hero layout. */
export function AuthPage({ mode }: AuthPageProps) {
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const isRegister = mode === 'register'

  if (user) return <Navigate to={redirectTo} replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setFieldErrors({})
    try {
      if (isRegister) await register(name, email, password)
      else await login(email, password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors.length > 0) {
        setFieldErrors(Object.fromEntries(err.fieldErrors.map((f) => [f.field, f.message])))
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      }
      setSubmitting(false)
    }
  }

  const fieldError = (field: string) =>
    fieldErrors[field] && <p className="mt-1.5 text-sm text-rose-600">{fieldErrors[field]}</p>

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-12 text-white lg:flex lg:flex-col">
        <div className="flex items-center gap-2 text-xl font-extrabold">
          <span className="grid size-9 place-items-center rounded-lg bg-white/20"><TicketIcon /></span>
          Seatwise
        </div>
        <div className="mt-auto max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">Great nights out start with the right seat.</h1>
          <p className="mt-4 text-lg text-indigo-100">Concerts, conferences, sports and theatre: find what's on and book in a few taps.</p>
        </div>
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-24 size-64 rounded-full bg-white/10" />
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-extrabold text-slate-900">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {isRegister ? 'Already have an account? ' : 'New here? '}
            <Link to={isRegister ? '/login' : '/register'} state={location.state} className="font-semibold text-indigo-600 hover:text-indigo-500">
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            {isRegister && (
              <div>
                <label htmlFor="name" className={label}>Full name</label>
                <input id="name" className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
                {fieldError('name')}
              </div>
            )}
            <div>
              <label htmlFor="email" className={label}>Email</label>
              <input id="email" type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
              {fieldError('email')}
            </div>
            <div>
              <label htmlFor="password" className={label}>Password</label>
              <input
                id="password"
                type="password"
                className={input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
              />
              {isRegister && !fieldErrors.password && <p className="mt-1.5 text-xs text-slate-400">At least 6 characters</p>}
              {fieldError('password')}
            </div>

            {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

            <button type="submit" className={`${btn.primary} w-full`} disabled={submitting}>
              {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
