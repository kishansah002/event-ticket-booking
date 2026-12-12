import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { Logo } from '../components/layout/Header'
import type { EventCategory } from '../api/types'
import { categoryStyles } from '../lib/categoryStyles'
import { btn, input, label } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'

const SHOWCASE: EventCategory[] = ['concert', 'sports', 'theatre', 'comedy', 'conference', 'festival']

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
      <section className="relative hidden overflow-hidden bg-slate-900 p-12 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(244,63,94,0.45),transparent_50%),radial-gradient(circle_at_85%_15%,rgba(168,85,247,0.35),transparent_45%)]" />
        <div className="relative"><Logo /></div>
        {/* Poster tiles: capped in size so the headline below always fits; hidden on short screens. */}
        <div className="relative flex min-h-0 flex-1 items-center py-8 [@media(max-height:640px)]:hidden" aria-hidden="true">
          <div className="grid w-full max-w-md grid-cols-3 gap-4">
            {SHOWCASE.map((c, i) => (
              <div
                key={c}
                className={`relative flex aspect-[3/4] flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-br ${categoryStyles[c].poster} shadow-lg ring-1 ring-white/15 ${i % 3 === 1 ? 'translate-y-5' : ''}`}
              >
                <div className="absolute -right-6 -top-6 size-16 rounded-full bg-white/10" />
                <span className="text-4xl drop-shadow">{categoryStyles[c].emoji}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-white/90">{categoryStyles[c].label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-auto max-w-md shrink-0">
          <h1 className="text-4xl font-extrabold leading-tight">Great nights out start with the right seat.</h1>
          <p className="mt-4 text-lg text-slate-300">Concerts, conferences, sports and theatre: find what's on and book in a few taps.</p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo light={false} /></div>
          <h2 className="text-2xl font-extrabold text-slate-900">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {isRegister ? 'Already have an account? ' : 'New here? '}
            <Link to={isRegister ? '/login' : '/register'} state={location.state} className="font-semibold text-rose-500 hover:text-rose-600">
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
