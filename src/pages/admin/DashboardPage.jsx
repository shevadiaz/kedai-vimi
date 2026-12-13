import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { getAdminDashboard } from '../../services/adminService'

function formatDate(value) {
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAdminDashboard()
      .then(result => active && setData(result))
      .catch(caught => active && setError(caught.message))
    return () => { active = false }
  }, [])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!data) return <div className="page-loader">Memuat dashboard...</div>

  return (
    <>
      <span className="eyebrow">OVERVIEW</span>
      <h1 className="admin-title">Dashboard <span className="text-green">Admin.</span></h1>
      <p className="admin-desc">Ringkasan program loyalty VIMI — tanpa input atau total transaksi penjualan.</p>
      <div className="stat-grid">
        <motion.div className="stat-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <div className="stat-top"><span>Total Member</span><div className="stat-icon">01</div></div><div className="stat-number">{data.totalMembers}</div><small>Akun customer terdaftar</small>
        </motion.div>
        <motion.div className="stat-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.06 }}>
          <div className="stat-top"><span>Kartu Aktif</span><div className="stat-icon green">02</div></div><div className="stat-number">{data.activeCards}</div><small>Kartu yang masih digunakan member</small>
        </motion.div>
        <motion.div className="stat-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.12 }}>
          <div className="stat-top"><span>Reward Ditukar</span><div className="stat-icon gold">03</div></div><div className="stat-number">{data.redeemed}</div><small>Original Thai Tea yang telah diredeem</small>
        </motion.div>
      </div>
      <div className="admin-dashboard-grid">
        <div className="admin-panel dashboard-activity-panel"><div className="admin-panel-head"><h3>Aktivitas Loyalty Terbaru</h3><Link className="btn-sm-vimi" to="/admin/loyalty">See All ↗</Link></div><div className="table-responsive dashboard-activity-scroll"><table className="admin-table dashboard-activity-table"><thead><tr><th>Waktu</th><th>Member</th><th>Aktivitas</th></tr></thead><tbody>{data.latest.length === 0 ? <tr><td colSpan={3}><div className="empty-state">Belum ada aktivitas stamp atau reward.</div></td></tr> : data.latest.map(log => <tr key={log.id}><td>{formatDate(log.created_at)}</td><td><strong>{log.member?.name || '-'}</strong><small>{log.member?.member_code || '-'}</small></td><td><span className={`badge-status ${log.type === 'stamp' ? 'active' : 'ready'}`}>{log.type === 'stamp' ? `+${log.quantity} stamp` : 'Reward ditukar'}</span></td></tr>)}</tbody></table></div></div>
        <div className="quick-card"><span className="eyebrow">QUICK ACTION</span><h3>Scan member</h3><p>Tambahkan stamp untuk pembelian Matcha Series.</p><Link to="/admin/scan" className="btn btn-green">Scan Member</Link></div>
      </div>
    </>
  )
}
