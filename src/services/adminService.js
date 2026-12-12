import { supabase } from './supabase'
import { readDemoData, readDemoSession, writeDemoData } from './demoAccounts'

function getDemoCustomerRow(data = readDemoData()) {
  const session = readDemoSession()
  const customer = {
    id: 'demo-customer',
    name: 'VIMI Customer',
    email: 'customer@vimi.demo',
    member_code: 'VIMI-D3M0000001',
    created_at: new Date().toISOString(),
  }
  return {
    ...customer,
    card: {
      id: 'demo-card',
      user_id: customer.id,
      stamps: data.stamps,
      status: data.status,
      started_at: data.started_at,
      expires_at: data.expires_at,
      created_at: data.started_at,
    },
    isAdminSession: session?.profile?.role === 'admin',
  }
}

export async function getAdminDashboard() {
  if (readDemoSession()?.profile?.role === 'admin') {
    const data = readDemoData()
    return {
      totalMembers: 1,
      activeCards: data.status === 'active' || data.status === 'ready' ? 1 : 0,
      redeemed: data.logs.filter(log => log.type === 'redeem').length,
      latest: data.logs.slice(0, 7).map(log => ({
        ...log,
        member: { name: 'VIMI Customer', member_code: 'VIMI-D3M0000001' },
      })),
    }
  }

  const { error: refreshError } = await supabase.rpc('refresh_expired_loyalty_cards')
  if (refreshError) throw refreshError

  const [members, cards, logs] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase.from('loyalty_cards').select('status', { count: 'exact' }).in('status', ['active', 'ready']),
    supabase.from('loyalty_logs').select('*').order('created_at', { ascending: false }).limit(7),
  ])
  if (members.error) throw members.error
  if (cards.error) throw cards.error
  if (logs.error) throw logs.error

  const redeemed = await supabase
    .from('loyalty_cards')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'redeemed')
  if (redeemed.error) throw redeemed.error

  const userIds = [...new Set((logs.data || []).map(log => log.user_id))]
  let memberMap = {}
  if (userIds.length) {
    const membersResult = await supabase
      .from('profiles')
      .select('id,name,member_code')
      .in('id', userIds)
    if (membersResult.error) throw membersResult.error
    memberMap = Object.fromEntries(membersResult.data.map(member => [member.id, member]))
  }

  return {
    totalMembers: members.count || 0,
    activeCards: cards.count || 0,
    redeemed: redeemed.count || 0,
    latest: (logs.data || []).map(log => ({ ...log, member: memberMap[log.user_id] })),
  }
}

export async function searchMembers(query = '') {
  if (readDemoSession()?.profile?.role === 'admin') {
    const member = getDemoCustomerRow()
    const term = query.toLowerCase()
    if (term && !member.name.toLowerCase().includes(term) && !member.member_code.toLowerCase().includes(term)) return []
    return [member]
  }

  let request = supabase
    .from('profiles')
    .select('id,name,email,phone,member_code,created_at')
    .eq('role', 'customer')
    .order('created_at', { ascending: false })
    .limit(100)

  if (query) {
    const escaped = query.replace(/,/g, ' ')
    request = request.or(`name.ilike.%${escaped}%,member_code.ilike.%${escaped}%`)
  }

  const { data: members, error } = await request
  if (error) throw error
  if (!members?.length) return []

  const ids = members.map(member => member.id)
  const { data: cards, error: cardsError } = await supabase
    .from('loyalty_cards')
    .select('id,user_id,stamps,status,started_at,expires_at,created_at')
    .in('user_id', ids)
    .order('created_at', { ascending: false })
  if (cardsError) throw cardsError

  const cardMap = new Map()
  cards?.forEach(card => {
    if (!cardMap.has(card.user_id)) cardMap.set(card.user_id, card)
  })

  return members.map(member => ({ ...member, card: cardMap.get(member.id) || null }))
}

export async function getMemberByCode(memberCode) {
  if (readDemoSession()?.profile?.role === 'admin') {
    const member = getDemoCustomerRow()
    return member.member_code.toLowerCase() === memberCode.trim().toLowerCase()
      ? {
          id: member.id,
          name: member.name,
          email: member.email,
          phone: '081234567890',
          member_code: member.member_code,
          created_at: member.created_at,
          card_id: member.card.id,
          stamps: member.card.stamps,
          status: member.card.status,
          started_at: member.card.started_at,
          expires_at: member.card.expires_at,
        }
      : null
  }

  const { data, error } = await supabase.rpc('admin_get_member', { p_member_code: memberCode })
  if (error) throw error
  return data?.[0] || null
}

export async function addStamp(memberCode, quantity) {
  if (readDemoSession()?.profile?.role === 'admin') {
    const data = readDemoData()
    if (memberCode.toLowerCase() !== 'vimi-d3m0000001') throw new Error('Member tidak ditemukan')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) throw new Error('Jumlah stamp harus antara 1 sampai 10')
    if (data.status !== 'active') throw new Error('Stamp sudah penuh. Tukarkan reward dahulu')
    if (data.stamps + quantity > 10) throw new Error('Melebihi 10 stamp')
    const stamps = data.stamps + quantity
    const next = {
      ...data,
      stamps,
      status: stamps === 10 ? 'ready' : 'active',
      started_at: data.started_at || new Date().toISOString(),
      expires_at: data.expires_at || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      logs: [{ id: crypto.randomUUID(), type: 'stamp', quantity, created_at: new Date().toISOString() }, ...data.logs],
    }
    writeDemoData(next)
    return { card_id: 'demo-card', stamps, status: next.status }
  }

  const { data, error } = await supabase.rpc('add_loyalty_stamp', {
    p_member_code: memberCode,
    p_quantity: quantity,
  })
  if (error) throw error
  return data
}

export async function redeemReward(memberCode) {
  if (readDemoSession()?.profile?.role === 'admin') {
    const data = readDemoData()
    if (memberCode.toLowerCase() !== 'vimi-d3m0000001') throw new Error('Member tidak ditemukan')
    if (data.status !== 'ready' || data.stamps !== 10) throw new Error('Reward belum tersedia')
    const next = {
      stamps: 0,
      status: 'active',
      started_at: null,
      expires_at: null,
      logs: [{ id: crypto.randomUUID(), type: 'redeem', quantity: 0, created_at: new Date().toISOString() }, ...data.logs],
    }
    writeDemoData(next)
    return { redeemed_card_id: 'demo-card', new_card_id: 'demo-card-new', status: 'redeemed' }
  }

  const { data, error } = await supabase.rpc('redeem_loyalty_reward', {
    p_member_code: memberCode,
  })
  if (error) throw error
  return data
}
