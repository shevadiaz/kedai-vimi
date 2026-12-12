const demoAccounts = {
  admin: {
    email: 'admin@vimi.demo',
    password: 'admin-demo123',
    profile: {
      id: 'demo-admin',
      name: 'VIMI Admin',
      email: 'admin@vimi.demo',
      role: 'admin',
      isDemo: true,
    },
  },
  customer: {
    email: 'customer@vimi.demo',
    password: 'customer-demo123',
    profile: {
      id: 'demo-customer',
      name: 'VIMI Customer',
      email: 'customer@vimi.demo',
      phone: '081234567890',
      role: 'customer',
      member_code: 'VIMI-D3M0000001',
      isDemo: true,
    },
  },
}

const demoStorageKey = 'vimi_demo_session'
const demoDataKey = 'vimi_demo_data'

export function isDemoAvailable() {
  return import.meta.env.DEV
}

export function readDemoSession() {
  if (!isDemoAvailable()) return null
  try {
    const stored = localStorage.getItem(demoStorageKey)
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

export function startDemoSession(email, password) {
  if (!isDemoAvailable()) return null

  const account = Object.values(demoAccounts).find(item =>
    item.email === email.trim().toLowerCase() && item.password === password,
  )
  if (!account) return null

  const session = {
    user: { id: account.profile.id, email: account.profile.email },
    profile: account.profile,
  }
  localStorage.setItem(demoStorageKey, JSON.stringify(session))
  window.dispatchEvent(new Event('vimi-demo-auth-change'))
  return session
}

export function clearDemoSession() {
  if (!isDemoAvailable()) return
  localStorage.removeItem(demoStorageKey)
  localStorage.removeItem(demoDataKey)
  window.dispatchEvent(new Event('vimi-demo-auth-change'))
}

export function readDemoData() {
  if (!isDemoAvailable()) return null
  try {
    const stored = localStorage.getItem(demoDataKey)
    if (stored) {
      const data = JSON.parse(stored)
      if (data.status === 'expired') data.status = data.stamps >= 10 ? 'ready' : 'active'
      delete data.expires_at
      localStorage.setItem(demoDataKey, JSON.stringify(data))
      return data
    }
  } catch {
    localStorage.removeItem(demoDataKey)
  }

  const startedAt = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
  const data = {
    stamps: 4,
    status: 'active',
    started_at: startedAt.toISOString(),
    logs: [
      { id: 'demo-log-2', type: 'stamp', quantity: 2, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'demo-log-1', type: 'stamp', quantity: 2, created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
    ],
  }
  localStorage.setItem(demoDataKey, JSON.stringify(data))
  return data
}

export function writeDemoData(data) {
  if (!isDemoAvailable()) return
  localStorage.setItem(demoDataKey, JSON.stringify(data))
}
