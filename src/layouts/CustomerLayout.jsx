import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Home, ShoppingBag, Heart, CircleUserRound, LogOut } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Brand from '../components/common/Brand'
import { useAuth } from '../contexts/AuthContext'
import { logout } from '../services/authService'

export default function CustomerLayout() {
  const [open, setOpen] = useState(false)
  const { user, profile, isDemo } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuActive, setMenuActive] = useState(location.pathname === '/' && location.hash === '#menu')

  useEffect(() => {
    function updateScrolled() {
      const next = window.scrollY > 18
      setScrolled(current => current === next ? current : next)
    }

    updateScrolled()
    window.addEventListener('scroll', updateScrolled, { passive: true })
    return () => window.removeEventListener('scroll', updateScrolled)
  }, [])

  useEffect(() => {
    setMenuActive(location.pathname === '/' && location.hash === '#menu')
    if (location.pathname !== '/') return undefined

    const menuSection = document.getElementById('menu')
    if (!menuSection) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      setMenuActive(entry.isIntersecting)
    }, { rootMargin: '-25% 0px -65% 0px' })

    observer.observe(menuSection)
    return () => observer.disconnect()
  }, [location.pathname, location.hash])

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <>
      <header className={`site-nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`}>
        <div className="container nav-wrap">
          <Brand />
          <nav id="mainNav" className={`nav-links ${open ? 'open' : ''}`} aria-label="Menu utama">
            <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
            <NavLink to="/loyalty" onClick={() => setOpen(false)}>Loyalty Card</NavLink>
            <NavLink to="/about" onClick={() => setOpen(false)}>About</NavLink>
          </nav>
          <div className="nav-actions">
            {user ? (
              profile?.role === 'admin' ? (
                <>
                  <NavLink className="btn btn-vimi" to="/admin">Admin Panel</NavLink>
                  <button className="nav-logout" type="button" onClick={handleLogout}><LogOut size={16} /> Logout</button>
                </>
              ) : (
                <>
                  <NavLink className="btn btn-vimi" to="/loyalty">
                    {profile?.name?.split(' ')[0] || 'Member'}
                  </NavLink>
                  <button className="nav-logout" type="button" onClick={handleLogout}><LogOut size={16} /> Logout</button>
                </>
              )
            ) : (
              <NavLink className="btn btn-vimi" to="/login">Login / Register</NavLink>
            )}
          </div>
          <button className="menu-toggle" type="button" onClick={() => setOpen(v => !v)} aria-label="Buka menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
      {isDemo && <div className="demo-mode-banner">Mode demo — perubahan hanya tersimpan di browser ini, bukan di database.</div>}
      <nav className={`mobile-bottom-nav ${user ? 'has-session' : ''}`} aria-label="Navigasi bawah">
        <NavLink to="/" end aria-current={menuActive ? 'false' : 'page'} className={({ isActive }) => isActive && !menuActive ? 'active' : ''}><Home size={20} /><span>Beranda</span></NavLink>
        <a href="/#menu" className={menuActive ? 'active' : undefined} aria-current={menuActive ? 'page' : undefined}><ShoppingBag size={20} /><span>Menu</span></a>
        <NavLink to="/loyalty"><Heart size={20} /><span>Rewards</span></NavLink>
        {user ? (
          <button type="button" onClick={handleLogout}><LogOut size={20} /><span>Logout</span></button>
        ) : (
          <NavLink to="/login"><CircleUserRound size={20} /><span>Login</span></NavLink>
        )}
      </nav>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Brand />
              <p>Good drinks, great moments. Temukan minuman favoritmu di kantin President University.</p>
            </div>
            <div>
              <div className="fw-bold mb-3">Quick Links</div>
              <div className="footer-links">
                <NavLink to="/">Home</NavLink>
                <NavLink to="/loyalty">Loyalty Card</NavLink>
                <NavLink to="/about">About Us</NavLink>
              </div>
            </div>
            <div>
              <div className="fw-bold mb-3">Get in Touch</div>
              <p>Kantin Lt. 2, President University<br />WhatsApp: 085774421150<br />Instagram: @vimi_tea</p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Kedai VIMI.</span>
            <span>Fresh drinks, made for you</span>
          </div>
        </div>
      </footer>
    </>
  )
}
