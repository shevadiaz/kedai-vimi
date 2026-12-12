const qrNode = document.getElementById('memberQr');
if (qrNode) {
  try {
    if (typeof VimiQRCode !== 'function') throw new Error('Missing QR module');
    VimiQRCode(qrNode, qrNode.dataset.code);
  } catch (error) {
    qrNode.innerHTML = '<small>QR gagal dimuat. Tunjukkan Member ID ini ke kasir: <b>' + qrNode.dataset.code + '</b></small>';
  }
}
