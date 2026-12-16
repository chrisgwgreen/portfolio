'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { EditorSession, signIn, signOut, watchSession } from './auth'
import styles from './AdminSignIn.module.css'

// Signs the site's editor in with Google. Once signed in, this browser loads
// the editor on every page of the site
export const AdminSignIn = () => {
  const [session, setSession] = useState<EditorSession | null>(null)
  const [error, setError] = useState('')
  const [isRefused, setIsRefused] = useState(false)

  useEffect(
    () =>
      watchSession(next => {
        // Only the site's editor stays signed in. Nothing tells anyone else
        // how editors are added: that's done in the Firebase console
        if (next.user && !next.isEditor) {
          setIsRefused(true)
          signOut()
          return
        }
        if (next.user) setIsRefused(false)
        setSession(next)
      }),
    []
  )

  const handleSignIn = async () => {
    setError('')
    try {
      await signIn()
    } catch (e) {
      // Closing the popup isn't worth an error
      const code = (e as { code?: string }).code
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError('Signing in didn’t work. Try again, or allow popups for this site.')
      }
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.heading}>Edit the site</h1>

        {!session && <p className={styles.copy}>Checking…</p>}

        {session && !session.user && (
          <>
            <p className={styles.copy}>Sign in with the Google account that edits this site.</p>
            <button type='button' className={styles.button} onClick={handleSignIn}>
              Sign in with Google
            </button>
          </>
        )}

        {/* Any other Google account is signed straight back out (see the effect above) */}
        {isRefused && (
          <p className={styles.copy} role='alert'>
            That Google account can’t edit this site.
          </p>
        )}

        {session?.user && session.isEditor && (
          <>
            <p className={styles.copy}>
              Signed in as {session.user.email}. The site now opens in edit mode in this browser.
            </p>
            <Link className={styles.button} href='/'>
              Go to the site
            </Link>
            <button type='button' className={styles.secondary} onClick={signOut}>
              Sign out
            </button>
          </>
        )}

        {error && (
          <p className={styles.error} role='alert'>
            {error}
          </p>
        )}
      </div>
    </main>
  )
}
