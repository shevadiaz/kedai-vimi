import { Link } from 'react-router-dom'
import { Coffee, Ticket } from 'lucide-react'

export default function FeatureCards() {
  const cards = [
    { to: '/#menu', icon: Coffee, title: 'Lihat Menu', text: 'Thai Tea, kopi, dan Matcha Series' },
    { to: '/loyalty', icon: Ticket, title: 'Loyalty Card', text: 'Kumpulkan 10 stamp Matcha Series' },
  ]

  return (
    <section className="feature-spread" aria-label="Jelajahi Kedai VIMI">
      <div className="feature-spread-inner">
        <div className="feature-spread-heading">
          <span className="eyebrow">KEDAI VIMI</span>
          <h2>Jelajahi VIMI</h2>
        </div>
        <div className="feature-card-stage">
          {cards.map((card, index) => (
            <Link
              className={`feature-item feature-item-${index + 1}`}
              to={card.to}
              key={card.title}
            >
              <span className="feature-icon"><card.icon size={27} strokeWidth={1.8} /></span>
              <span><strong>{card.title}</strong><p>{card.text}</p></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
