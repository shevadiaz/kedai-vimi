import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from '../../components/common/Reveal'
import FeatureCards from '../../components/common/FeatureCards'

gsap.registerPlugin(ScrollTrigger)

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
  const heroRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const context = gsap.context(() => {
      gsap.to('.hero-product-cutout', {
        y: 34,
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 },
      })
      gsap.to('.hero-stage-blob', {
        y: -18,
        rotate: -8,
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.4 },
      })
    }, heroRef)

    return () => context.revert()
  }, [])

  return (
    <main>
      <section className="hero" ref={heroRef}>
        <div className="container hero-grid">
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}>
            <span className="pill">Freshly brewed, happily served</span>
            <h1>Good drinks,<br /><em>great moments.</em></h1>
            <p>Selamat datang di Kedai VIMI! Dari Thai Tea yang creamy, varian coffee, sampai Matcha Series favoritmu. Temukan minuman yang pas untuk setiap suasana.</p>
            <div className="hero-actions">
              <a className="btn btn-vimi" href="#menu">Explore Our Menu &nbsp;↗</a>
              <Link className="btn btn-outline-vimi" to="/loyalty">Kedai VIMI Rewards</Link>
            </div>
          </motion.div>
          <motion.div
            className="hero-product-stage"
            aria-label="Foto asli minuman Kedai VIMI"
            initial={{ opacity: 0, clipPath: 'inset(12% 0 12% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0 0% 0)' }}
            transition={{ duration: 1.05, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-stage-blob" />
            <div className="hero-stage-ring" />
            <img className="hero-product-cutout" src="/assets/images/kedai-vimi-gelas-cutout.webp" alt="Empat gelas minuman asli Kedai VIMI" />
            <div className="hero-stage-caption"><span><strong>Freshly made at Kedai VIMI</strong><small>Our real drinks, made for you</small></span></div>
          </motion.div>
        </div>
      </section>
      <FeatureCards />

      <section className="section" id="menu">
        <div className="container">
          <Reveal><div className="section-head"><span className="eyebrow">KEDAI VIMI MENU</span><h2>Find your <span className="text-orange">favorite sip.</span></h2><p>Bukan cuma matcha! Jelajahi pilihan minuman VIMI dari empat kategori berikut.</p></div></Reveal>
          <div className="category-nav" role="tablist">
            {Object.keys(menu).map(name => <button type="button" key={name} className={`category-tab ${category === name ? 'active' : ''}`} onClick={() => setCategory(name)}>{name}</button>)}
          </div>
          <motion.div className="menu-panel active" key={category} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42 }}>
            <div className="menu-panel-inner">
              <div className="menu-topline"><div><span className="eyebrow">DRINKS COLLECTION</span><h3>{category}</h3></div></div>
              <div className="menu-list">
                {menu[category].map(([name, price], index) => (
                  <motion.div
                    className="menu-row"
                    key={name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.36, delay: index * 0.035 }}
                  >
                    <span>{name}</span><span>{formatIdr(price)}</span>
                  </motion.div>
                ))}
              </div>
              {category === 'Matcha Series' && (
                <><div className="menu-note">Pembelian Matcha Series tanpa BYOT bisa mendapatkan 1 stamp untuk setiap cup.</div><img className="matcha-menu" src="/assets/images/matcha-menu-original.jpg" alt="Foto asli menu Matcha Series VIMI" /></>
              )}
            </div>
          </motion.div>
          <p className="menu-extra">Extra topping boba: Rp2.000. Harga dapat berubah mengikuti informasi dari VIMI.</p>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <Reveal><div className="banner-byot"><motion.div whileHover={{ y: -3 }}><span className="eyebrow">SMALL ACTION, BIG IMPACT</span><h3>Bring your own <em>tumbler.</em></h3><p>Bawa tumbler sendiri saat membeli minuman VIMI. Program BYOT berlaku untuk semua varian dan terpisah dari loyalty stamp.</p><Link to="/byot" className="btn btn-green">Discover BYOT</Link></motion.div></div></Reveal>
        </div>
      </section>
    </main>
  )
}
