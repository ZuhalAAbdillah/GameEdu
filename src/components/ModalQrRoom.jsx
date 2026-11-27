import { useEffect, useState } from 'react';
import GambarQr from './GambarQr.jsx';
import { buatUrlGabungRoom } from '../lib/qr.js';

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

  const asalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'http://localhost:5173/';
  const urlGabung = buatUrlGabungRoom(sesi.kodeRoom, asalUrl);
  const kodeBersih = sesi.kodeRoom.replace(/\s+/g, '');

  function handleSalinLink() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(urlGabung).catch(() => {});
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
            <span>{sesi.kelas}</span>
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
              nilai={urlGabung}
              ukuran={220}
              label={`Kode QR Room ${sesi.kodeRoom}`}
              onSiapUrl={setQrUrlGambar}
            />
          </div>

          <div className="qr-room-info">
            <h2 id="judul-modal-qr" className="qr-room-judul">
              {sesi.templateNama}
            </h2>
            <p className="qr-room-sub">
              {sesi.bab} · Mode {sesi.mode} · {sesi.jumlahSoal} soal
            </p>
            <div className="qr-room-kode-label">Atau masukkan kode room</div>
            <div className="qr-room-kode-besar">{sesi.kodeRoom}</div>
            <p className="qr-room-petunjuk">
              Siswa dapat memindai QR ini dengan kamera HP atau tombol{' '}
              <strong>Pindai QR di smartboard</strong> pada mode DOLAN.
            </p>
          </div>
        </div>

        <div className="qr-room-url" title={urlGabung}>
          {urlGabung}
        </div>

        <div className="pratinjau-aksi">
          <button
            type="button"
            className="btn-batal-gelap"
            onClick={handleSalinLink}
          >
            {sudahSalin ? 'Link tersalin ✓' : 'Salin link gabung'}
          </button>
          {qrUrlGambar && (
            <a
              href={qrUrlGambar}
              download={`QR_GameEdu_${kodeBersih}.png`}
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
