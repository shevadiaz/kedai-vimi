import { supabase } from './supabase'
import { clearDemoSession, startDemoSession } from './demoAccounts'

export async function registerCustomer({ name, phone, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name, phone: phone || null },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  })
  if (error) throw error
  return data
}

export async function login(email, password) {
  const demoSession = startDemoSession(email, password)
  if (demoSession) return { ...demoSession, profile: demoSession.profile }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single()
  if (profileError) throw profileError
  return { ...data, profile }
}

export async function logout() {
  if (localStorage.getItem('vimi_demo_session')) {
    clearDemoSession()
    return
  }
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
