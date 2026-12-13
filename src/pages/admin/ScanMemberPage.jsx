import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { addStamp, getMemberByCode, redeemReward } from '../../services/adminService'

function formatDate(value) {
  if (!value) return 'Belum dimulai'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
}

export default function ScanMemberPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [code, setCode] = useState(searchParams.get('member')?.toUpperCase() || '')
  const [member, setMember] = useState(null)
  const [loading, setLoading] = useState(false)
  const [scannerStarting, setScannerStarting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [quantity, setQuantity] = useState(1)
  const scannerRef = useRef(null)
  const scannedRef = useRef(false)
  const mountedRef = useRef(true)

  async function lookup(value) {
    if (!value.trim()) return
    setLoading(true)
    setError('')
    setNotice('')
    try {
      const result = await getMemberByCode(value.trim())
      setMember(result)
      setSearchParams({ member: value.trim().toUpperCase() })
      setQuantity(1)
    } catch (caught) {
      setMember(null)
      setError(caught.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const initial = searchParams.get('member')
    if (initial) lookup(initial)
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (scannerRef.current) {
        scannerRef.current.clear().catch(caught => console.error('Unable to stop the member QR scanner.', caught))
      }
    }
  }, [])

  async function startScanner() {
    if (scannerRef.current || scannerStarting) return
    setScannerStarting(true)
    setError('')

    try {
      const { Html5QrcodeScanner } = await import('html5-qrcode')
      if (!mountedRef.current) return

      const startButton = document.getElementById('startScan')
      const reader = document.getElementById('reader')
      if (!startButton || !reader) return

      scannedRef.current = false
      const scanner = new Html5QrcodeScanner(
        'reader',
        { fps: 10, qrbox: { width: 220, height: 220 }, rememberLastUsedCamera: true },
        false,
      )
      scannerRef.current = scanner
      document.getElementById('scannerPlaceholder')?.classList.add('d-none')
      reader.classList.remove('d-none')
      scanner.render(decodedText => {
        if (scannedRef.current) return
        const match = decodedText.trim().toUpperCase()
        if (!/^VIMI-[A-F0-9]{10}$/.test(match)) {
          setError('QR ini bukan QR member VIMI.')
          return
        }
        scannedRef.current = true
        setCode(match)
        lookup(match)
        scanner.clear().catch(caught => console.error('Unable to stop the member QR scanner.', caught))
        scannerRef.current = null
        reader.classList.add('d-none')
        document.getElementById('scannerPlaceholder')?.classList.remove('d-none')
      }, () => {})
    } catch (caught) {
      if (mountedRef.current) {
        setError(caught.message || 'Kamera tidak dapat dijalankan.')
        const scanner = scannerRef.current
        scannerRef.current = null
        if (scanner) scanner.clear().catch(error => console.error('Unable to stop the member QR scanner.', error))
        document.getElementById('reader')?.classList.add('d-none')
        document.getElementById('scannerPlaceholder')?.classList.remove('d-none')
      }
    } finally {
      if (mountedRef.current) setScannerStarting(false)
    }
  }

  async function handleAddStamp(event) {
    event.preventDefault()
    if (!member?.member_code) return
    if (!window.confirm('Pembelian Matcha Series sudah diverifikasi kasir. Tambahkan stamp sesuai jumlah cup?')) return
    setLoading(true)
    setError('')
    setNotice('')
    try {
      await addStamp(member.member_code, quantity)
      await lookup(member.member_code)
      setNotice(`${quantity} stamp berhasil ditambahkan.`)
    } catch (caught) {
      setError(caught.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRedeem() {
    if (!member?.member_code) return
    if (!window.confirm('Pastikan customer sudah menerima 1 Original Thai Tea gratis. Tandai reward sudah ditukar?')) return
    setLoading(true)
    setError('')
    setNotice('')
    try {
      await redeemReward(member.member_code)
      await lookup(member.member_code)
      setNotice('Reward berhasil ditukar. Kartu baru sudah siap.')
    } catch (caught) {
      setError(caught.message)
    } finally {
      setLoading(false)
    }
  }

  const maxQuantity = member ? Math.max(1, 10 - (member.stamps || 0)) : 10

  return (
    <>
      <span className="eyebrow">MEMBER VERIFICATION</span>
      <h1 className="admin-title">Scan <span className="text-green">Member.</span></h1>
      <p className="admin-desc">Tambahkan stamp untuk pembelian Matcha Series yang sudah diverifikasi.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      {notice && <motion.div className="alert alert-success" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>{notice}</motion.div>}
      <div className="scan-layout">
        <div className="admin-panel">
          <h3>Scan QR Customer</h3>
          <p>Minta customer membuka Loyalty Card dan menunjukkan QR member-nya.</p>
          <div className="scanner-stage">
            <div id="scannerPlaceholder" className="text-center">
              <div className="scanner-frame">QR</div>
              <div>Arahkan kamera ke QR member</div>
              <button id="startScan" type="button" className="btn btn-green" onClick={startScanner} disabled={scannerStarting}>{scannerStarting ? 'Menyiapkan kamera...' : 'Gunakan Kamera'}</button>
            </div>
            <div id="reader" className="d-none" />
          </div>
          <p className="camera-note">Akses kamera memerlukan HTTPS atau localhost.</p>
          <hr />
          <div className="manual-search">
            <label htmlFor="memberCode">Atau cari dengan Member ID</label>
            <div className="search-row">
              <input id="memberCode" value={code} onChange={event => setCode(event.target.value.toUpperCase())} placeholder="VIMI-A1B2C3D4E5" />
              <button type="button" className="btn btn-green" onClick={() => lookup(code)} disabled={loading}>Cari Member ↗</button>
            </div>
          </div>
        </div>
        <div className="admin-panel">
          <h3>Detail Member</h3>
          {!member && <div className="empty-state"><div className="empty-icon">QR</div><strong>{loading ? 'Memuat member...' : 'Belum ada member dipilih'}</strong></div>}
          {member && (
            <div className="scan-result">
              <span className="badge-status active">✓ Member ditemukan</span>
              <h3>{member.name}</h3>
              <div>{member.member_code}</div>
              <div className="info-pair"><span>Status kartu</span><strong>{member.status === 'ready' ? 'Reward Ready' : 'Active'}</strong></div>
              <div className="info-pair"><span>Stamp sekarang</span><strong className="big-stamps">{member.stamps || 0} / 10</strong></div>
              <div className="info-pair"><span>Stamp pertama</span><strong>{formatDate(member.started_at)}</strong></div>
              {member.status === 'ready' ? (
                <div><div className="hint">Stamp sudah lengkap. Reward 1 Original Thai Tea siap ditukar.</div><button className="btn btn-vimi w-100 mt-3" type="button" onClick={handleRedeem} disabled={loading}>Konfirmasi Tukar Reward</button></div>
              ) : (
                <form onSubmit={handleAddStamp} className="stamp-form">
                  <label htmlFor="stampQty">Jumlah cup Matcha Series yang dibeli</label>
                  <div className="quantity-row"><button type="button" onClick={() => setQuantity(v => Math.max(1, v - 1))}>−</button><input id="stampQty" type="number" min={1} max={maxQuantity} value={quantity} onChange={event => setQuantity(Math.min(maxQuantity, Math.max(1, Number(event.target.value))))} /><button type="button" onClick={() => setQuantity(v => Math.min(maxQuantity, v + 1))}>+</button><span>1 cup = 1 stamp</span></div>
                  <button className="btn btn-vimi w-100" type="submit" disabled={loading}>Tambah Stamp</button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
