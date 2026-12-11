import { useEffect, useState } from 'react';
import GambarQr from './GambarQr.jsx';
import { formatKodeRoom } from '../../hooks/useArena.js';

export default function ModalQrRoom({ sesi, onTutup }) {
  const [qrUrlGambar, setQrUrlGambar] = useState('');
  const [sudahSalin, setSudahSalin] = useState(false);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onTutup();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTutup]);

  if (!sesi) return null;

  const kodeBersih = String(sesi.kodeRoom).replace(/\D/g, '');
  const kodeTampil = formatKodeRoom(kodeBersih);
  const payloadQr = `DOLAN-ROOM:${kodeBersih}`;

  function handleSalinKode() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(kodeBersih).catch(() => {});
    }
    setSudahSalin(true);
    window.setTimeout(() => setSudahSalin(false), 2000);
  }

  return (
    <div
      className="modal-latar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-modal-qr"
      onClick={onTutup}
    >
      <div
        className="modal-pratinjau modal-qr-room"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pratinjau-kepala">
          <div className="pratinjau-meta-pill">
            <span>Smartboard QR</span>
            <span>·</span>
            <span>{sesi.kelasNama}</span>
          </div>
          <button
            type="button"
            className="btn-tutup-modal"
            onClick={onTutup}
            aria-label="Tutup jendela QR"
          >
            ×
          </button>
        </div>

        <div className="qr-room-konten">
          <div className="qr-bungkus-putih">
            <GambarQr
              nilai={payloadQr}
              ukuran={220}
              label={`Kode QR Room ${kodeTampil}`}
              onSiapUrl={setQrUrlGambar}
            />
          </div>

          <div className="qr-room-info">
            <h2 id="judul-modal-qr" className="qr-room-judul">
              {sesi.nama}
            </h2>
            <p className="qr-room-sub">
              {sesi.kuisJudul} · Mode {sesi.mode}
            </p>
            <div className="qr-room-kode-label">Kode room untuk aplikasi siswa</div>
            <div className="qr-room-kode-besar">{kodeTampil}</div>
            <p className="qr-room-petunjuk">
              Siswa memindai QR ini atau mengetik kode 6 digit pada aplikasi mobile DOLAN.
            </p>
          </div>
        </div>

        <div className="pratinjau-aksi">
          <button
            type="button"
            className="btn-batal-gelap"
            onClick={handleSalinKode}
          >
            {sudahSalin ? 'Kode tersalin ✓' : 'Salin kode room'}
          </button>
          {qrUrlGambar && (
            <a
              href={qrUrlGambar}
              download={`QR_DOLAN_${kodeBersih}.png`}
              className="btn-batal-gelap btn-link-unduh"
            >
              Unduh PNG QR
            </a>
          )}
          <button type="button" className="btn-smartboard" onClick={onTutup}>
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
