import { useState } from 'react'
import { Link } from 'react-router-dom'
import FeatureCards from '../../components/common/FeatureCards'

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

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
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
          <div className="section-head"><span className="eyebrow">KEDAI VIMI MENU</span><h2>Find your <span className="text-orange">favorite sip.</span></h2><p>Bukan cuma matcha! Jelajahi pilihan minuman VIMI dari empat kategori berikut.</p></div>
          <div className="category-nav" role="tablist">
            {Object.keys(menu).map(name => <button type="button" key={name} className={`category-tab ${category === name ? 'active' : ''}`} onClick={() => setCategory(name)}>{name}</button>)}
          </div>
          <div className="menu-panel active" key={category}>
            <div className="menu-panel-inner">
              <div className="menu-topline"><div><span className="eyebrow">DRINKS COLLECTION</span><h3>{category}</h3></div></div>
              <div className="menu-list">
                {menu[category].map(([name, price]) => (
                  <div className="menu-row" key={name}>
                    <span>{name}</span><span>{formatIdr(price)}</span>
                  </div>
                ))}
              </div>
              {category === 'Matcha Series' && (
                <><div className="menu-note">Setiap pembelian 1 cup Matcha Series mendapatkan 1 stamp.</div><img className="matcha-menu" src="/assets/images/matcha-menu-original.jpg" alt="Foto asli menu Matcha Series VIMI" /></>
              )}
            </div>
          </div>
          <p className="menu-extra">Extra topping boba: Rp2.000. Harga dapat berubah mengikuti informasi dari VIMI.</p>
        </div>
      </section>
    </main>
  )
}
