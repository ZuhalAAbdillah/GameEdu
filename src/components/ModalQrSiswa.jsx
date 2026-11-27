import { useEffect, useState } from 'react';
import GambarQr from './GambarQr.jsx';
import { buatUrlLoginSiswa } from '../lib/qr.js';

export default function ModalQrSiswa({ siswa, namaKelas, onTutup }) {
  const [qrUrlGambar, setQrUrlGambar] = useState('');
  const [sudahSalin, setSudahSalin] = useState(false);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onTutup();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTutup]);

  if (!siswa) return null;

  const asalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'http://localhost:5173/';
  const urlLogin = buatUrlLoginSiswa(siswa.nis, siswa.pin, asalUrl);

  function handleSalinLink() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(urlLogin).catch(() => {});
    }
    setSudahSalin(true);
    window.setTimeout(() => setSudahSalin(false), 2000);
  }

  return (
    <div
      className="modal-latar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-modal-qr-siswa"
      onClick={onTutup}
    >
      <div
        className="modal-pratinjau modal-qr-room"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pratinjau-kepala">
          <div className="pratinjau-meta-pill">
            <span>Kartu Akses Siswa</span>
            <span>·</span>
            <span>{namaKelas}</span>
          </div>
          <button
            type="button"
            className="btn-tutup-modal"
            onClick={onTutup}
            aria-label="Tutup kartu QR siswa"
          >
            ×
          </button>
        </div>

        <div className="qr-room-konten">
          <div className="qr-bungkus-putih">
            <GambarQr
              nilai={urlLogin}
              ukuran={220}
              label={`Kartu QR Login ${siswa.nama}`}
              onSiapUrl={setQrUrlGambar}
            />
          </div>

          <div className="qr-room-info">
            <h2 id="judul-modal-qr-siswa" className="qr-room-judul">
              {siswa.nama}
            </h2>
            <p className="qr-room-sub">
              {namaKelas} · Akun Terverifikasi DOLAN
            </p>
            <div className="qr-room-kode-label">Kredensial login siswa</div>
            <div className="qr-siswa-kredensial">
              <div>
                <span>NIS</span>
                <strong>{siswa.nis}</strong>
              </div>
              <div>
                <span>PIN</span>
                <strong>{siswa.pin}</strong>
              </div>
            </div>
            <p className="qr-room-petunjuk">
              Bagikan kartu QR atau NIS &amp; PIN ini khusus kepada siswa bersangkutan agar
              akun tidak dimasuki siswa lain.
            </p>
          </div>
        </div>

        <div className="pratinjau-aksi">
          <button
            type="button"
            className="btn-batal-gelap"
            onClick={handleSalinLink}
          >
            {sudahSalin ? 'Link login tersalin ✓' : 'Salin link login'}
          </button>
          {qrUrlGambar && (
            <a
              href={qrUrlGambar}
              download={`KartuQR_${siswa.nis}_${siswa.nama.replace(/\s+/g, '_')}.png`}
              className="btn-batal-gelap btn-link-unduh"
            >
              Unduh PNG Kartu QR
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
