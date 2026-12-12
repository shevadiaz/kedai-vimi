import { Link } from 'react-router-dom'
import { Coffee, Recycle, Ticket } from 'lucide-react'

export default function FeatureCards() {
  const cards = [
    { to: '/#menu', icon: Coffee, title: 'Explore Our Drinks', text: 'Thai Tea, Original Rasa, Coffee & Matcha', eyebrow: '01 / DISCOVER' },
    { to: '/byot', icon: Recycle, title: 'Bring Your Own Tumbler', text: 'Program BYOT untuk semua varian', eyebrow: '02 / GROW GREEN' },
    { to: '/loyalty', icon: Ticket, title: 'VIMI Loyalty Card', text: 'Kumpulkan stamp dari Matcha Series', eyebrow: '03 / REWARD' },
  ]

  return (
    <section className="feature-spread" aria-label="Fitur utama Vimi">
      <div className="feature-spread-inner">
        <div className="feature-spread-heading">
          <span className="eyebrow">CHOOSE YOUR VIMI MOMENT</span>
          <h2>Temukan cara menikmati VIMI</h2>
        </div>
        <div className="feature-card-stage">
          {cards.map((card, index) => (
            <Link
              className={`feature-item feature-item-${index + 1}`}
              to={card.to}
              key={card.title}
            >
              <span className="feature-card-eyebrow">{card.eyebrow}</span>
              <span className="feature-icon"><card.icon size={27} strokeWidth={1.8} /></span>
              <span><strong>{card.title}</strong><p>{card.text}</p></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
