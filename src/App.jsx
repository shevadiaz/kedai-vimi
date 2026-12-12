import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import CustomerLayout from './layouts/CustomerLayout'
import AdminLayout from './layouts/AdminLayout'
import HomePage from './pages/customer/HomePage'
import BYOTPage from './pages/customer/BYOTPage'
import LoyaltyPage from './pages/customer/LoyaltyPage'
import AboutPage from './pages/customer/AboutPage'
import AuthPage from './pages/customer/AuthPage'
import DashboardPage from './pages/admin/DashboardPage'
import ScanMemberPage from './pages/admin/ScanMemberPage'
import LoyaltyDataPage from './pages/admin/LoyaltyDataPage'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, profile, loading, isAdmin } = useAuth()
  if (loading) return <div className="page-loader">Memuat...</div>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && (!profile || !isAdmin)) return <Navigate to="/" replace />
  if (!adminOnly && profile?.role === 'admin') return <Navigate to="/admin" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/byot" element={<BYOTPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route
          path="/loyalty"
          element={
            <ProtectedRoute>
              <LoyaltyPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="scan" element={<ScanMemberPage />} />
        <Route path="loyalty" element={<LoyaltyDataPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
