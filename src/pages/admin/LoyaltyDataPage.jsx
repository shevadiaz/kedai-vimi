import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { searchMembers } from '../../services/adminService'

function formatDate(value) {
  if (!value) return 'Belum dimulai'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
}

export default function LoyaltyDataPage() {
  const [query, setQuery] = useState('')
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load(search = '') {
    setLoading(true)
    setError('')
    try {
      setMembers(await searchMembers(search.trim()))
    } catch (caught) {
      setError(caught.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function submit(event) {
    event.preventDefault()
    load(query)
  }

  return (
    <>
      <span className="eyebrow">YOUR MEMBERS</span>
      <h1 className="admin-title">Loyalty <span className="text-green">Data.</span></h1>
      <p className="admin-desc">Pantau progres stamp member, masa berlaku kartu, dan reward.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="admin-panel mt-4">
        <div className="loyalty-directory-head"><h3>Member Directory</h3><form onSubmit={submit} className="search-row"><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Cari nama atau Member ID..." /><button className="btn btn-green" type="submit">Cari</button></form></div>
        <div className="table-responsive"><table className="admin-table"><thead><tr><th>Member ID</th><th>Nama</th><th>Stamps</th><th>Status</th><th>Berlaku sampai</th><th>Aksi</th></tr></thead><tbody>{loading ? <tr><td colSpan={6}><div className="empty-state">Memuat data member...</div></td></tr> : members.length === 0 ? <tr><td colSpan={6}><div className="empty-state">Tidak ada member yang cocok.</div></td></tr> : members.map(member => {
          const card = member.card
          const status = card?.status || 'active'
          return (
            <tr key={member.id}><td className="member-code">{member.member_code}</td><td>{member.name}</td><td><strong>{card?.stamps || 0} / 10</strong></td><td><span className={`badge-status ${status}`}>{status === 'ready' ? 'Reward Ready' : status === 'expired' ? 'Expired' : status === 'redeemed' ? 'Redeemed' : 'Active'}</span></td><td>{formatDate(card?.expires_at)}</td><td><Link className="btn-sm-vimi" to={`/admin/scan?member=${encodeURIComponent(member.member_code)}`}>Lihat Detail ↗</Link></td></tr>
          )
        })}</tbody></table></div>
        <small className="directory-note">Menampilkan maksimal 100 member terbaru.</small>
      </div>
    </>
  )
}
