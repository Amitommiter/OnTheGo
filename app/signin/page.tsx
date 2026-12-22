'use client'

import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  onAuthStateChanged,
  reload,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  User,
} from 'firebase/auth'
import { auth } from '../../lib/firebase'

function readableAuthError(error: unknown) {
  const code = (error as { code?: string })?.code
  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'This email already has an account. Try Google sign-in or use the password for that account.',
    'auth/email-already-exists': 'This email already has an account. Try Google sign-in or use the password for that account.',
    'auth/invalid-credential': 'Email or password is incorrect. If you’re new, choose “Create an account” below.',
    'auth/user-not-found': 'No account was found for this email. Choose “Create an account” below.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/weak-password': 'Choose a stronger password (at least 6 characters).',
    'auth/popup-blocked': 'The Google sign-in window was blocked. Allow pop-ups and try again.',
    'auth/popup-closed-by-user': 'Google sign-in was closed before finishing.',
    'auth/network-request-failed': 'Network connection failed. Check your connection and retry.',
  }
  return (code && messages[code]) || 'Sign-in could not be completed. Please try again.'
}

export default function SignInPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [emailUser, setEmailUser] = useState<User | null>(null)

  useEffect(() => onAuthStateChanged(auth, (currentUser) => {
    const passwordOnlyUnverified = Boolean(currentUser && currentUser.providerData.some((provider) => provider.providerId === 'password') && !currentUser.emailVerified)
    setUser(currentUser)
    setReady(true)
    if (currentUser && !passwordOnlyUnverified) router.replace('/workspace')
  }), [router])

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    const password = String(data.get('password') || '')
    try {
      if (creating) {
        const credential = await createUserWithEmailAndPassword(auth, email, password)
        await sendEmailVerification(credential.user)
        setEmailUser(credential.user)
        setNotice(`We sent a verification link to ${email}. Open it, then come back and check your verification.`)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
    } catch (authError) {
      setError(readableAuthError(authError))
    } finally {
      setBusy(false)
    }
  }

  async function googleSignIn() {
    setBusy(true)
    setError('')
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (authError) {
      setError(readableAuthError(authError))
    } finally {
      setBusy(false)
    }
  }

  const needsEmailVerification = Boolean(user && user.providerData.some((provider) => provider.providerId === 'password') && !user.emailVerified)

  async function resendVerification() {
    if (!emailUser) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await sendEmailVerification(emailUser)
      setNotice(`A fresh verification link was sent to ${emailUser.email}.`)
    } catch (authError) {
      setError(readableAuthError(authError))
    } finally {
      setBusy(false)
    }
  }

  async function checkVerification() {
    setBusy(true)
    setError('')
    try {
      if (auth.currentUser) {
        await reload(auth.currentUser)
        setUser(auth.currentUser)
        if (!auth.currentUser.emailVerified) setError('Your email is not verified yet. Open the link in your inbox, then try again.')
      }
    } catch (authError) {
      setError(readableAuthError(authError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      {ready && (!user || needsEmailVerification) && <button className="auth-back" type="button" onClick={() => {
        const returnToWorkspace = new URLSearchParams(window.location.search).get('returnTo') === 'workspace'
        router.replace(returnToWorkspace ? '/?view=workspace' : '/')
      }}>← Back to OnTheGo</button>}
      <section className="auth-card" aria-labelledby="auth-title">
        <p className="auth-eyebrow">OnTheGo · Practice workspace</p>
        {!ready || (user && !needsEmailVerification) ? <p className="auth-status" role="status">{user ? 'Opening your workspace…' : 'Checking your sign-in…'}</p> : user && needsEmailVerification ? (
          <>
            <h1 id="auth-title">Verify your email</h1>
            <p className="auth-description">{notice || `A verification link was sent to ${user.email}. Open it to confirm this email before continuing.`}</p>
            {error && <p className="auth-error" role="alert">{error}</p>}
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <button className="auth-submit" type="button" disabled={busy} onClick={checkVerification}>{busy ? 'Checking…' : 'I verified my email'}</button>
            <button className="auth-secondary" type="button" disabled={busy} onClick={resendVerification}>Resend verification link</button>
            <button className="auth-toggle" type="button" disabled={busy} onClick={async () => { await signOut(auth); setNotice('') }}>Use another account</button>
          </>
        ) : (
          <>
            <h1 id="auth-title">{creating ? 'Create your account' : 'Welcome back'}</h1>
            <p className="auth-description">Sign in to continue to your practice workspace.</p>
            <button className="auth-google" type="button" disabled={busy} onClick={googleSignIn}>
              <svg className="google-mark" aria-hidden="true" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91a11.2 11.2 0 0 1-4.79 7.35l7.73 6C44.36 38.23 47 31.94 47 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.78l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
              Continue with Google
            </button>
            <div className="auth-divider"><span>or use email</span></div>
            <form className="auth-form" onSubmit={submitEmail}>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required />
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete={creating ? 'new-password' : 'current-password'} minLength={6} required />
              {error && <p className="auth-error" role="alert">{error}</p>}
              {notice && <p className="auth-notice" role="status">{notice}</p>}
              <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in with email'}</button>
            </form>
            <button className="auth-toggle" type="button" disabled={busy} onClick={() => { setCreating((value) => !value); setError('') }}>
              {creating ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </button>
          </>
        )}
      </section>
    </main>
  )
}
