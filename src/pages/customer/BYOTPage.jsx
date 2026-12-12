import { motion } from 'motion/react'
import Reveal from '../../components/common/Reveal'

export default function BYOTPage() {
  return (
    <main>
      <section className="hero-byot">
        <div className="container hero-byot-grid">
          <div><span className="eyebrow">VIMI GOES GREEN</span><h1>Bring Your<br /><em>Own Tumbler.</em></h1><p>Satu langkah kecil untuk kebiasaan yang lebih baik. Bawa tumbler sendiri ke VIMI, pilih minuman favoritmu dari <strong>semua varian</strong>, dan nikmati benefit BYOT.</p><a href="#cara-byot" className="btn btn-green mt-3">How It Works ↓</a></div>
          <div className="byot-art"><div className="ring" /><div className="tumbler"><div className="tumbler-shine" /></div></div>
        </div>
      </section>
      <section><div className="container metric-grid">
        {[['22 oz','Ukuran tumbler yang digunakan'],['Min. 4 cup','Minimal pembelian untuk mengikuti BYOT'],['Rp2.000','Diskon BYOT sesuai ketentuan program']].map(([title,text],index) => (
          <motion.div className="metric-card" key={title} initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }} viewport={{ once:true,amount:.35 }} transition={{ duration:.55,delay:index*.08 }}>
            <strong>{title}</strong><p>{text}</p>
          </motion.div>
        ))}
      </div></section>
      <section className="section" id="cara-byot"><div className="container">
        <Reveal><div className="section-head"><span className="eyebrow">HOW IT WORKS</span><h2>BYOT is <span className="text-green">simple.</span></h2><p>Tidak membutuhkan akun, QR, atau scan loyalty card.</p></div></Reveal>
        <div className="steps-grid">
          {[['01 / PREPARE','Bring your tumbler','Siapkan tumbler pribadi ukuran 22 oz untuk dibawa ke VIMI.'],['02 / ORDER','Choose any variant','Beli minimal 4 cup dari varian Thai Tea, Original Rasa, Coffee, atau Matcha Series.'],['03 / ENJOY','Get your discount','Kasir memberikan potongan BYOT sesuai ketentuan. Selesai, tanpa scan member.']].map(([step,title,text],index)=>(
            <motion.div className="step-card" key={title} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.3}} transition={{duration:.5,delay:index*.08}}>
              <span className="step-number">{step}</span><h3>{title}</h3><p>{text}</p>
            </motion.div>
          ))}
        </div>
        <div className="rules-panel mt-4"><strong>Harap diperhatikan:</strong> Program BYOT tidak dapat digabungkan dengan loyalty stamp. Ketentuan diskon tetap mengikuti konfirmasi pengelola VIMI.</div>
      </div></section>
    </main>
  )
}
