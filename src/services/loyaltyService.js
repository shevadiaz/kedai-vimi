import { supabase } from './supabase'
import { readDemoData, readDemoSession } from './demoAccounts'

export async function getCurrentLoyalty() {
  const demo = readDemoSession()
  if (demo?.profile?.role === 'customer') {
    const data = readDemoData()
    return {
      profile: demo.profile,
      card: {
        id: 'demo-card',
        user_id: demo.profile.id,
        stamps: data.stamps,
        status: data.status,
        started_at: data.started_at,
        expires_at: data.expires_at,
      },
      logs: data.logs,
    }
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .single()
  if (profileError) throw profileError

  const { data: ensuredCard, error: ensureError } = await supabase.rpc(
    'ensure_current_card',
    { p_user_id: profile.id },
  )
  if (ensureError) throw ensureError

  const { data: card, error: cardError } = await supabase
    .from('loyalty_cards')
    .select('*')
    .eq('user_id', profile.id)
    .in('status', ['active', 'ready'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (cardError) throw cardError

  const { data: logs, error: logsError } = await supabase
    .from('loyalty_logs')
    .select('id,type,quantity,created_at')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(8)
  if (logsError) throw logsError

  return { profile, card: card || ensuredCard, logs: logs || [] }
}
