import { Link } from 'react-router-dom'

export default function Brand({ to = '/', className = '' }) {
  return (
    <Link className={`brand ${className}`} to={to} aria-label="Kedai VIMI">
      <span className="brand-icon" aria-hidden="true">V</span>
      <span className="brand-name">KEDAI VIMI</span>
    </Link>
  )
}
