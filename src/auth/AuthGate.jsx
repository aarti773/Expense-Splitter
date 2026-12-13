import { useEffect, useState } from 'react'
import campus from '../campus.svg'
import { confirmation, supabase } from './client'
import { validateSignup } from './config'

function Field({ label, name, autoComplete, ...props }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        className="mt-2 block w-full rounded-xl border border-slate-300 p-3 text-base font-normal"
        required
        name={name}
        autoComplete={autoComplete}
        {...props}
      />
    </label>
  )
}

function AuthForm({ initialMessage }) {
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(initialMessage)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const email = fields.get('email').trim()
    const password = fields.get('password')
    const invalid =
      signup && validateSignup(password, fields.get('confirmation'))
    if (invalid) return setMessage(invalid)
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = signup
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo:
                window.location.origin + window.location.pathname,
            },
          })
        : await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        if (error.status === 429)
          setMessage('Too many attempts. Please wait before retrying.')
        else if (error.code === 'email_not_confirmed')
          setMessage('Confirm your email before signing in.')
        else
          setMessage(
            signup
              ? 'Could not sign up. Check your email address and password requirements.'
              : 'Could not sign in. Check your email and password.',
          )
      } else if (signup && !data.session) {
        form.reset()
        setMessage(
          'Check your email for a confirmation link. Open it in this browser, then sign in.',
        )
      }
    } catch {
      setMessage('Could not connect. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">
        {signup ? 'Create account' : 'Sign in'}
      </h1>
      <form onSubmit={submit}>
        <fieldset
          key={String(signup)}
          disabled={busy || !supabase}
          className="space-y-4"
        >
          <Field
            label="Email address"
            type="email"
            name="email"
            autoComplete="email"
          />
          <Field
            label={signup ? 'Password (8+ characters)' : 'Password'}
            type="password"
            name="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
          />
          {signup && (
            <Field
              label="Confirm password"
              type="password"
              name="confirmation"
              autoComplete="new-password"
            />
          )}
          <button
            className="w-full rounded-xl bg-emerald-800 p-3 font-bold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-500"
            type="submit"
          >
            {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}
          </button>
        </fieldset>
      </form>
      <p role="status" className="mt-4 text-sm leading-6">
        {supabase
          ? message
          : 'Authentication is unavailable. Configure Supabase as described in the README.'}
      </p>
      <button
        type="button"
        disabled={busy}
        className="py-3 font-semibold text-emerald-800 hover:underline"
        onClick={() => {
          setSignup(!signup)
          setMessage('')
        }}
      >
        {signup ? 'Already registered? Sign in' : 'New here? Sign up'}
      </button>
    </>
  )
}

export function Logout() {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  async function logout() {
    setBusy(true)
    setFailed(false)
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      setFailed(Boolean(error))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={logout}
        className="min-h-11 px-2 text-sm font-bold text-emerald-800 hover:underline"
      >
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
      {failed && <p role="alert">Sign out failed. Please retry.</p>}
    </div>
  )
}

export default function AuthGate({ children }) {
  const [session, setSession] = useState(supabase ? undefined : null)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!supabase) return
    let active = true
    let subscription
    async function restore() {
      const notice = await confirmation
      if (!active) return
      setMessage(notice)
      // Supabase emits INITIAL_SESSION after reading persisted state.
      subscription = supabase.auth.onAuthStateChange((event, current) => {
        if (!active) return
        if (event === 'SIGNED_OUT' || current) setMessage('')
        setSession(current)
      }).data.subscription
    }
    restore().catch(() => {
      if (active) {
        setMessage('Could not restore your session. Reload to retry.')
        setSession(null)
      }
    })
    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])
  if (session) return children
  return (
    <main className="wrapper grid min-h-dvh place-items-center py-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm md:grid-cols-2">
        <div className="flex flex-col justify-between bg-[#dff4ea]">
          <div className="p-6 md:p-10">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
              IITR Hostel Edition
            </p>
            <p className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
              Expense Splitter
            </p>
          </div>
          <img src={campus} alt="" className="w-full max-md:hidden" />
        </div>
        <div className="p-6 md:p-10">
          {session === undefined ? (
            <p role="status">Checking your session…</p>
          ) : (
            <AuthForm initialMessage={message} />
          )}
        </div>
      </div>
    </main>
  )
}
