import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabase'
import { clearDemoSession, readDemoSession } from '../services/demoAccounts'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadSession(nextSession) {
      if (!active) return
      setSession(nextSession)
      if (!nextSession?.user) {
        setProfile(null)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', nextSession.user.id)
        .maybeSingle()

      if (active) {
        setProfile(error ? null : data)
        setLoading(false)
      }
    }

    function loadDemoSession() {
      const demoSession = readDemoSession()
      if (demoSession) {
        setSession(demoSession)
        setProfile(demoSession.profile)
        setLoading(false)
        return true
      }
      return false
    }

    function handleDemoAuthChange() {
      if (!loadDemoSession()) {
        setSession(null)
        setProfile(null)
        setLoading(false)
      }
    }

    if (!loadDemoSession()) {
      supabase.auth.getSession().then(({ data }) => {
        if (!loadDemoSession()) loadSession(data.session)
      })
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (loadDemoSession()) return
      setLoading(true)
      loadSession(nextSession)
    })
    window.addEventListener('vimi-demo-auth-change', handleDemoAuthChange)

    return () => {
      active = false
      listener.subscription.unsubscribe()
      window.removeEventListener('vimi-demo-auth-change', handleDemoAuthChange)
    }
  }, [])

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAdmin: profile?.role === 'admin',
    isDemo: Boolean(profile?.isDemo),
  }), [session, profile, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
