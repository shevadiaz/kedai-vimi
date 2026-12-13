import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { motion } from 'motion/react'
import { useAuth } from '../../contexts/AuthContext'
import { getCurrentLoyalty } from '../../services/loyaltyService'
import { logout } from '../../services/authService'

function formatDate(value) {
  if (!value) return 'Belum dimulai'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
}

export default function LoyaltyPage() {
  const { profile } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getCurrentLoyalty()
      .then(result => active && setData(result))
      .catch(caught => active && setError(caught.message))
    return () => { active = false }
  }, [])

  if (error) return <main className="loyalty-hero"><div className="container"><div className="alert alert-danger">{error}</div></div></main>
  if (!data) return <main className="loyalty-hero"><div className="container page-loader">Memuat loyalty card...</div></main>

  const stamps = data.card?.stamps || 0
  const status = data.card?.status || 'active'

  return (
    <main>
      <section className="loyalty-hero"><div className="container">
        <div className="section-head mb-0"><span className="eyebrow">KEDAI VIMI REWARDS CLUB</span><h1>Every matcha <span className="text-green">counts.</span></h1><p>1 cup Matcha Series = 1 stamp. Kumpulkan 10 stamp, dapatkan 1 Original Thai Tea gratis!</p></div>
        <div className="loyalty-layout">
          <div className="member-card">
            <div className="member-card-top"><div><span className="eyebrow">YOUR DIGITAL MEMBER CARD</span><div><strong>VIMI</strong> <small className="text-green">REWARDS</small></div></div></div>
            <div className="member-card-bottom">
              <div><div className="member-id">MEMBER ID</div><h3>{profile?.member_code}</h3><div className="member-id">MEMBER NAME</div><div>{profile?.name}</div><small>Tunjukkan QR ini ke kasir setelah membeli Matcha Series.</small></div>
              <div className="member-qr"><QRCodeSVG value={profile?.member_code || ''} size={128} level="M" includeMargin /></div>
            </div>
          </div>
          <div className="progress-card">
            <div className="progress-header"><span className="eyebrow">YOUR STAMP PROGRESS</span><span className={`badge-status ${status === 'ready' ? 'ready' : 'active'}`}>{status === 'ready' ? 'Reward Ready' : 'Active'}</span></div>
            <div className="progress-title"><h3>My Stamps</h3><div>{stamps} <span>/ 10</span></div></div>
            <motion.div className="stamp-grid" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.045 } } }}>
              {Array.from({ length: 10 }, (_, index) => (
                <motion.div
                  className={`stamp ${index < stamps ? 'filled' : ''}`}
                  key={index}
                  variants={{ hidden: { opacity: 0, scale: 0.78 }, visible: { opacity: 1, scale: 1 } }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                >
                {index < stamps ? 'Done' : String(index + 1).padStart(2, '0')}
                </motion.div>
              ))}
            </motion.div>
              <div className="progress-vimi"><motion.span initial={{ width: 0 }} animate={{ width: `${stamps * 10}%` }} transition={{ duration: 0.65, ease: 'easeOut' }} /></div>
              {stamps === 10
                ? <motion.p className="reward-ready" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>Reward tersedia. Tunjukkan QR member kepada admin untuk menukar 1 Original Thai Tea gratis.</motion.p>
                : <p className="stamp-remaining">Tinggal <strong>{10 - stamps} stamp</strong> lagi untuk reward kamu.</p>}
            <div className="rules-panel"><strong>Ketentuan kartu</strong><ul><li>1 cup Matcha Series = 1 stamp</li><li>10 stamp = 1 Original Thai Tea gratis</li><li>Kartu tidak memiliki masa kedaluwarsa</li><li>Stamp pertama: <strong>{formatDate(data.card?.started_at)}</strong></li></ul></div>
          </div>
        </div>
        <div className="loyalty-history-grid">
          <div className="admin-panel"><h3>Riwayat Loyalty</h3><div className="table-responsive"><table className="history-table"><thead><tr><th>Tanggal</th><th>Aktivitas</th><th>Detail</th></tr></thead><tbody>{data.logs.length === 0 ? <tr><td colSpan={3}>Belum ada stamp. Yuk, coba Matcha Series favoritmu!</td></tr> : data.logs.map(log => <tr key={log.id}><td>{formatDate(log.created_at)}</td><td>{log.type === 'stamp' ? 'Stamp Matcha Series' : 'Penukaran reward'}</td><td>{log.type === 'stamp' ? `+${log.quantity} stamp` : '1 Original Thai Tea gratis'}</td></tr>)}</tbody></table></div></div>
          <div className="quick-card"><span className="eyebrow">MEMBER ACCOUNT</span><h3>Halo, {profile?.name?.split(' ')[0]}</h3><p>QR member ini unik untuk akunmu. Tunjukkan ke kasir setiap membeli Matcha Series.</p><button className="btn btn-outline-vimi" type="button" onClick={logout}>Logout</button></div>
        </div>
      </div></section>
    </main>
  )
}
