import { ExternalLink } from 'lucide-react'
import { motion } from 'motion/react'

export default function AboutPage() {
  return (
    <main>
      <section className="about-hero"><div className="container about-grid">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32 }}>
          <span className="eyebrow">GET TO KNOW US</span><h1 className="about-title">A little more<br /><em>about Kedai VIMI.</em></h1><p>Kedai VIMI menyediakan beragam pilihan minuman untuk menemani aktivitasmu — mulai dari Thai Tea, Original Rasa, Coffee, hingga Matcha Series. Mampir langsung ke kedai kami di kantin President University!</p><div className="hero-actions"><a className="btn btn-vimi" href="https://wa.me/6285774421150" target="_blank" rel="noreferrer">Chat via WhatsApp <ExternalLink size={14} /></a><a className="btn btn-outline-vimi" href="/#menu">Explore Menu</a></div>
        </motion.div>
        <div className="about-photo-gallery">
          <motion.figure className="about-gallery-booth" initial={{ opacity: 0, clipPath: 'inset(0 12% 0 12%)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0 0)' }} transition={{ duration: 0.55, delay: 0.08 }}><img src="/assets/images/vimi-kantin-original.png" alt="Foto asli booth Kedai VIMI" /><figcaption><span>01</span> Our menu & booth</figcaption></motion.figure>
          <motion.figure className="about-gallery-drinks" initial={{ opacity: 0, clipPath: 'inset(0 12% 0 12%)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0 0)' }} transition={{ duration: 0.55, delay: 0.18 }}><img src="/assets/images/kedai-vimi-foto-produk.webp" alt="Foto asli empat minuman Kedai VIMI" /><figcaption><span>02</span> Fresh drinks at VIMI</figcaption></motion.figure>
        </div>
      </div></section>
      <section className="section section-soft"><div className="container">
        <div className="section-head"><span className="eyebrow">COME SAY HI</span><h2>Find us, <span className="text-orange">stay connected.</span></h2></div>
        <div className="contact-grid">
          <motion.div className="contact-card" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.3 }}><span className="contact-icon"><img src="/assets/images/icon-location.svg" alt="" /></span><strong>Visit Our Booth</strong><p>Kantin Lantai 2, President University, Cikarang.</p></motion.div>
          <motion.a className="contact-card contact-card-link" href="https://wa.me/6285774421150" target="_blank" rel="noreferrer" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.3, delay: 0.06 }}><span className="contact-icon"><img src="/assets/images/icon-whatsapp.svg" alt="" /></span><strong>WhatsApp</strong><p>085774421150</p><span className="contact-link-hint">Chat sekarang ↗</span></motion.a>
          <motion.a className="contact-card contact-card-link" href="https://www.instagram.com/vimi_tea" target="_blank" rel="noreferrer" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.3, delay: 0.12 }}><span className="contact-icon"><img src="/assets/images/icon-instagram.svg" alt="" /></span><strong>Instagram</strong><p>@vimi_tea</p><span className="contact-link-hint">Lihat Instagram ↗</span></motion.a>
        </div>
      </div></section>
    </main>
  )
}
