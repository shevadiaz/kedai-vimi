const startBtn = document.getElementById('startScan');
const reader = document.getElementById('reader');
const placeholder = document.getElementById('scannerPlaceholder');
const help = document.getElementById('scanHelp');
if (startBtn && reader) {
  startBtn.addEventListener('click', () => {
    if (typeof Html5QrcodeScanner === 'undefined') {
      help.textContent = 'Library scan belum dimuat. Periksa internet, atau cari dengan Member ID secara manual.';
      return;
    }
    placeholder.classList.add('d-none');
    reader.classList.remove('d-none');
    try {
      const scanner = new Html5QrcodeScanner('reader', {
        fps: 10, qrbox: { width: 220, height: 220 }, rememberLastUsedCamera: true
      }, false);
      let wasScanned = false;
      scanner.render((decodedText) => {
        if (wasScanned) return;
        wasScanned = true;
        if (!/^VIMI-[A-Fa-f0-9]{10}$/.test(decodedText.trim())) {
          wasScanned = false;
          help.textContent = 'QR ini bukan QR member VIMI. Silakan scan QR yang ada pada Loyalty Card.';
          return;
        }
        window.location.href = startBtn.dataset.url + '?member=' + encodeURIComponent(decodedText.trim());
      }, () => {});
    } catch (error) {
      help.textContent = 'Kamera gagal dibuka. Gunakan HTTPS / localhost, atau cari Member ID manual.';
      reader.classList.add('d-none');
      placeholder.classList.remove('d-none');
    }
  });
}
const qtyInput = document.getElementById('stampQty');
const qtyMinus = document.getElementById('qtyMinus');
const qtyPlus = document.getElementById('qtyPlus');
if (qtyInput && qtyMinus && qtyPlus) {
  const update = (change) => {
    const min = Number(qtyInput.min || 1);
    const max = Number(qtyInput.max || 10);
    qtyInput.value = String(Math.min(max, Math.max(min, Number(qtyInput.value || 1) + change)));
  };
  qtyMinus.addEventListener('click', () => update(-1));
  qtyPlus.addEventListener('click', () => update(1));
}
