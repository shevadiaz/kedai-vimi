import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../../components/common/Brand'
import { motion } from 'motion/react'
import { useAuth } from '../../contexts/AuthContext'
import { login, registerCustomer } from '../../services/authService'
import { isDemoAvailable } from '../../services/demoAccounts'

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login'
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user) navigate(profile?.role === 'admin' ? '/admin' : '/loyalty', { replace: true })
  }, [user, profile, navigate])

  function update(event) {
    const { name, value } = event.target
    setForm(previous => ({
      ...previous,
      [name]: name === 'email' ? value.trim().toLowerCase() : value,
    }))
  }

  function useDemoAccount(email, password) {
    setForm(previous => ({ ...previous, email, password }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (!isLogin && form.password !== form.confirm) {
      setError('Konfirmasi password tidak sama.')
      return
    }

    setSubmitting(true)
    try {
      if (isLogin) {
        const result = await login(form.email.trim().toLowerCase(), form.password)
        navigate(result.profile?.role === 'admin' ? '/admin' : '/loyalty')
      } else {
        const result = await registerCustomer({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        })
        if (result.session) {
          navigate('/loyalty')
        } else {
          setNotice('Pendaftaran berhasil. Jika Supabase meminta konfirmasi email, Confirm email masih aktif di pengaturan Authentication.')
        }
      }
    } catch (caught) {
      setError(caught.message || 'Terjadi kesalahan autentikasi.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-body">
      <div className="auth-shell">
        <Brand className="auth-brand" />
        <motion.div className="auth-panel" initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }} transition={{ duration:.3,ease:'easeOut' }}>
          <span className="eyebrow">KEDAI VIMI REWARDS CLUB</span>
          <h1>{isLogin ? 'Welcome back.' : 'Join the membership.'}</h1>
          <p>{isLogin ? 'Login untuk membuka QR member dan melihat progress stamp.' : 'Daftar gratis untuk mendapatkan member QR dan loyalty card Matcha Series.'}</p>
          {error && <div className="alert alert-danger">{error}</div>}
          {notice && <div className="alert alert-success">{notice}</div>}
          {isLogin && isDemoAvailable() && (
            <div className="demo-access">
              <strong>Akun demo untuk preview</strong>
              <p>Data demo hanya tersimpan di browser ini dan tidak masuk ke database.</p>
              <div className="demo-account-list">
                <button type="button" onClick={() => useDemoAccount('customer@vimi.demo', 'customer-demo123')}>
                  <span>Customer</span><code>customer@vimi.demo</code><small>Password: customer-demo123</small>
                </button>
                <button type="button" onClick={() => useDemoAccount('admin@vimi.demo', 'admin-demo123')}>
                  <span>Admin</span><code>admin@vimi.demo</code><small>Password: admin-demo123</small>
                </button>
              </div>
            </div>
          )}
          <form onSubmit={submit}>
            {!isLogin && <div className="form-group"><label htmlFor="name">Nama lengkap</label><input id="name" name="name" value={form.name} onChange={update} required minLength={2} maxLength={100} /></div>}
            <div className="form-group"><label htmlFor="email">Email</label><input id="email" name="email" type="email" value={form.email} onChange={update} required autoComplete="email" autoCapitalize="none" spellCheck={false} inputMode="email" /></div>
            {!isLogin && <div className="form-group"><label htmlFor="phone">WhatsApp (opsional)</label><input id="phone" name="phone" value={form.phone} onChange={update} autoComplete="tel" /></div>}
            <div className="form-group"><label htmlFor="password">Password</label><input id="password" name="password" type="password" value={form.password} onChange={update} required minLength={isLogin ? 1 : 8} autoComplete={isLogin ? 'current-password' : 'new-password'} /></div>
            {!isLogin && <div className="form-group"><label htmlFor="confirm">Konfirmasi password</label><input id="confirm" name="confirm" type="password" value={form.confirm} onChange={update} required minLength={8} autoComplete="new-password" /></div>}
            <button className="btn btn-vimi w-100" type="submit" disabled={submitting}>{submitting ? 'Memproses...' : isLogin ? 'Login to Kedai VIMI ↗' : 'Create My Account ↗'}</button>
          </form>
          <div className="auth-switch">{isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'} <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Register here' : 'Login here'}</Link></div>
          <Link className="auth-back" to="/">← Back to Home</Link>
        </motion.div>
      </div>
    </main>
  )
}
