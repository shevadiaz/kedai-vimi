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
      },
      logs: data.logs,
    }
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) throw new Error(`Sesi login tidak dapat diverifikasi: ${userError.message}`)
  if (!userData.user) throw new Error('Sesi login tidak ditemukan. Silakan login kembali.')

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userData.user.id)
    .maybeSingle()
  if (profileError) throw new Error(`Profil member gagal dimuat: ${profileError.message}`)
  if (!profile) {
    throw new Error('Profil member belum tersedia untuk akun ini. Silakan login kembali atau hubungi admin.')
  }

  const { data: ensuredCard, error: ensureError } = await supabase.rpc(
    'ensure_current_card',
    { p_user_id: profile.id },
  )
  if (ensureError) throw new Error(`Loyalty card gagal dimuat: ${ensureError.message}`)
  if (!ensuredCard) throw new Error('Loyalty card belum tersedia untuk akun ini.')

  const { data: logs, error: logsError } = await supabase
    .from('loyalty_logs')
    .select('id,type,quantity,created_at')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(8)
  if (logsError) throw new Error(`Riwayat loyalty gagal dimuat: ${logsError.message}`)

  return { profile, card: ensuredCard, logs }
}
