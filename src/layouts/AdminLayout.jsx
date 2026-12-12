import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, ScanLine, ClipboardList, ExternalLink, LogOut } from 'lucide-react'
import Brand from '../components/common/Brand'
import { useAuth } from '../contexts/AuthContext'
import { logout } from '../services/authService'

export default function AdminLayout() {
  const { profile, isDemo } = useAuth()

  return (
    <div className="admin-body">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <Brand to="/admin" />
          <p className="side-caption">WORKSPACE</p>
          <nav className="side-nav" aria-label="Navigasi admin">
            <NavLink to="/admin" end><LayoutDashboard size={19} /><span className="text-nav">Dashboard</span></NavLink>
            <NavLink to="/admin/scan"><ScanLine size={19} /><span className="text-nav">Scan Member</span></NavLink>
            <NavLink to="/admin/loyalty"><ClipboardList size={19} /><span className="text-nav">Loyalty Data</span></NavLink>
          </nav>
          <div className="admin-sidebar-bottom">
            <p className="side-caption">ACCOUNT</p>
            <NavLink className="admin-view-site" to="/"><ExternalLink size={14} /> Lihat Website</NavLink>
            <button className="side-logout" type="button" onClick={logout}><LogOut size={15} /> Logout</button>
          </div>
        </aside>
        <main className="admin-main">
          <div className="admin-top">
            <div className="breadcrumb-v">KEDAI VIMI / ADMIN PANEL</div>
            <div className="admin-user-wrap">
              <div className="admin-user">
                <div><strong>{profile?.name || 'Admin'}</strong><small>Admin / Kasir</small></div>
                <div className="avatar">V</div>
              </div>
              <button className="admin-top-logout" type="button" onClick={logout}><LogOut size={16} /><span>Logout</span></button>
            </div>
          </div>
          {isDemo && <div className="demo-mode-banner">Mode demo — perubahan hanya tersimpan di browser ini, bukan di database.</div>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
