import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import FeatureCards from '../../components/common/FeatureCards'
import { loadScrollTools } from '../../lib/scrollTools'

const menuPanelVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, staggerChildren: 0.045 },
  },
  exit: { opacity: 0, y: -4, transition: { duration: 0.16 } },
}

const menuRowVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
}

const menu = {
  'Thai Tea': [
    ['Thai Tea Original', 15000], ['Green Tea', 17000], ['Thai Milo', 18000],
    ['Thai Ovaltine', 18000], ['Thai Royal Choco', 18000], ['Thai Hazelnut', 18000],
  ],
  'Original Rasa': [
    ['Brown Sugar Milk', 18000], ['Teh Tarik Malay', 18000], ['Red Velvet', 18000],
    ['Choco Hazelnut', 18000], ['Taro', 18000], ['Milo', 18000],
    ['Ovaltine', 18000], ['Choco Oreo', 18000],
  ],
  Coffee: [
    ['Coffee Thailand', 18000], ['Cappuccino', 18000], ['Caramel Latte', 18000],
    ['Coffee Gula Aren', 18000], ['Tiramisu Coffee', 18000], ['Coffee Milo', 20000],
    ['Coffee Hazelnut', 20000], ['Coffee Oreo', 20000],
  ],
  'Matcha Series': [
    ['Matcha Latte', 23000], ['Red Velvet Matcha', 28000],
    ['Matcha Ube', 28000], ['Matcha Coffee', 28000],
  ],
}

const formatIdr = amount => `Rp${amount.toLocaleString('id-ID')}`

export default function HomePage() {
  const [category, setCategory] = useState('Thai Tea')
  const pageRef = useRef(null)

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
          media.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.from('.hero-copy > *', {
              autoAlpha: 0,
              y: 18,
              duration: 0.62,
              stagger: 0.09,
              ease: 'power2.out',
            })

            gsap.fromTo('.hero-product-cutout', {
              autoAlpha: 0,
              clipPath: 'inset(0 48% 0 48%)',
            }, {
              autoAlpha: 1,
              clipPath: 'inset(0 0 0 0)',
              duration: 0.9,
              delay: 0.12,
              ease: 'power2.out',
            })

            gsap.utils.toArray('.home-scroll-reveal').forEach(element => {
              gsap.fromTo(element, { autoAlpha: 0, y: 16 }, {
                autoAlpha: 1,
                y: 0,
                duration: 0.55,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: element,
                  start: 'top 88%',
                  toggleActions: 'play none none reverse',
                },
              })
            })
          })

          media.add('(min-width: 881px) and (prefers-reduced-motion: no-preference)', () => {
            gsap.to('.hero-product-stage', {
              y: 30,
              ease: 'none',
              scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 0.8,
              },
            })
          })
        }, pageRef)
      })
      .catch(error => console.error('Unable to initialize homepage scroll animations.', error))

    return () => {
      disposed = true
      media?.revert()
      context?.revert()
    }
  }, [])

  return (
    <main ref={pageRef}>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill">Freshly brewed, happily served</span>
            <h1>Good drinks,<br /><em>great moments.</em></h1>
            <p>Selamat datang di Kedai VIMI! Dari Thai Tea yang creamy, varian coffee, sampai Matcha Series favoritmu. Temukan minuman yang pas untuk setiap suasana.</p>
            <div className="hero-actions">
              <a className="btn btn-vimi" href="#menu">Explore Our Menu &nbsp;↗</a>
              <Link className="btn btn-outline-vimi" to="/loyalty">Kedai VIMI Rewards</Link>
            </div>
          </div>
          <div className="hero-product-stage" aria-label="Foto asli minuman Kedai VIMI">
            <img className="hero-product-cutout" src="/assets/images/kedai-vimi-hero-photo.webp" alt="Empat gelas minuman asli Kedai VIMI" />
          </div>
        </div>
      </section>
      <FeatureCards />

      <section className="section" id="menu">
        <div className="container">
          <div className="section-head home-scroll-reveal"><span className="eyebrow">KEDAI VIMI MENU</span><h2>Find your <span className="text-orange">favorite sip.</span></h2><p>Bukan cuma matcha! Jelajahi pilihan minuman VIMI dari empat kategori berikut.</p></div>
          <div className="category-nav home-scroll-reveal" role="tablist" aria-label="Kategori menu">
            {Object.keys(menu).map(name => (
              <motion.button
                type="button"
                key={name}
                role="tab"
                aria-selected={category === name}
                className={`category-tab ${category === name ? 'active' : ''}`}
                onClick={() => setCategory(name)}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
              >
                {name}
              </motion.button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="menu-panel active"
              key={category}
              variants={menuPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="menu-panel-inner">
                <div className="menu-topline"><div><span className="eyebrow">DRINKS COLLECTION</span><h3>{category}</h3></div></div>
                <motion.div className="menu-list" variants={menuPanelVariants}>
                  {menu[category].map(([name, price]) => (
                    <motion.div className="menu-row" key={name} variants={menuRowVariants}>
                      <span>{name}</span><span>{formatIdr(price)}</span>
                    </motion.div>
                  ))}
                </motion.div>
                {category === 'Matcha Series' && (
                  <><div className="menu-note">Setiap pembelian 1 cup Matcha Series mendapatkan 1 stamp.</div><img className="matcha-menu" src="/assets/images/matcha-menu-original.jpg" alt="Foto asli menu Matcha Series VIMI" /></>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
          <p className="menu-extra">Extra topping boba: Rp2.000. Harga dapat berubah mengikuti informasi dari VIMI.</p>
        </div>
      </section>
    </main>
  )
}
