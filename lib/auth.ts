import { useEffect, useState } from 'react'
import { Session, User } from '@supabase/supabase-js'
import { supabase } from './supabase'

function getRedirectBase(): string {
  return window.location.origin
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Google OAuth
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${getRedirectBase()}/auth/callback`,
    },
  })
  if (error) throw error
  return data
}

// GitHub OAuth
export async function signInWithGithub() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${getRedirectBase()}/auth/callback`,
    },
  })
  if (error) throw error
  return data
}

export async function signOut() {
  // Clear all local state tied to the current session
  localStorage.removeItem('venom_checklist_dismissed')
  localStorage.removeItem('venom_desired_username')
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return { user, session, loading }
}
