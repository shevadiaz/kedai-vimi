import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Coffee, MapPin, Ticket } from 'lucide-react'
import { loadScrollTools } from '../../lib/scrollTools'

export default function FeatureCards() {
  const sectionRef = useRef(null)
  const cards = [
    { to: '/#menu', icon: Coffee, title: 'Lihat Menu', text: 'Thai Tea, kopi, dan Matcha Series' },
    { to: '/loyalty', icon: Ticket, title: 'Loyalty Card', text: 'Kumpulkan 10 stamp Matcha Series' },
    { to: '/about', icon: MapPin, title: 'Kunjungi VIMI', text: 'Temukan kami di Kantin President University' },
  ]

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let disposed = false
    let media
    let context

    loadScrollTools()
      .then(({ gsap }) => {
        if (disposed) return

        media = gsap.matchMedia()
        context = gsap.context(() => {
          const cardElements = gsap.utils.toArray('.feature-spread-card')

          media.add('(min-width: 881px) and (prefers-reduced-motion: no-preference)', () => {
            gsap.fromTo(cardElements, {
              x: index => [28, 0, -28][index],
              y: index => [10, -5, 10][index],
              rotate: index => [-2, 0, 2][index],
              scale: 0.96,
            }, {
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.8,
              },
            })
          })

          media.add('(max-width: 880px) and (prefers-reduced-motion: no-preference)', () => {
            gsap.fromTo(cardElements, { autoAlpha: 0, y: 16 }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 78%',
                toggleActions: 'play none none reverse',
              },
            })
          })
        }, sectionRef)
      })
      .catch(error => console.error('Unable to initialize homepage card animation.', error))

    return () => {
      disposed = true
      media?.revert()
      context?.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} className="feature-spread" aria-label="Jelajahi Kedai VIMI">
      <div className="feature-spread-inner">
        <div className="feature-spread-heading">
          <span className="eyebrow">KEDAI VIMI</span>
          <h2>Jelajahi VIMI</h2>
        </div>
        <div className="feature-card-stage">
          {cards.map((card, index) => (
            <Link
              className={`feature-item feature-spread-card feature-item-${index + 1}`}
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
