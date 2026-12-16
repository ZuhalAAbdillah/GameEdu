import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { gabungSesiSiswa } from '../../services/api.js';

function formatEnamDigit(nilai) {
  const d = String(nilai ?? '').replace(/\D/g, '').slice(0, 6);
  return d.length > 3 ? `${d.slice(0, 3)} ${d.slice(3)}` : d;
}

function ekstrakKodeRoomDariQr(mentah) {
  const teks = String(mentah ?? '').trim();
  const polaLabel = teks.match(/(?:kode|room)[=:\s/]+(\d{6})/i);
  if (polaLabel) return polaLabel[1];
  const polaAkhir = teks.match(/(\d{6})(?!.*\d)/);
  if (polaAkhir) return polaAkhir[1];
  return teks.replace(/\D/g, '').slice(0, 6);
}

export default function SiswaGabungPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profilSiswa } = useOutletContext();
  const [kodeRoom, setKodeRoom] = useState(() =>
    String(searchParams.get('kode') ?? '').replace(/\D/g, '').slice(0, 6)
  );
  const [panggilan, setPanggilan] = useState(
    String(profilSiswa?.nama || '').split(' ')[0] || ''
  );
  const [sedangScan, setSedangScan] = useState(false);
  const [pesanScan, setPesanScan] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState('');

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function hentikanKamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setSedangScan(false);
  }

  async function mulaiPindaiQr() {
    setError('');
    setPesanScan('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Perangkat ini belum mendukung kamera browser. Ketik 6 digit kode room secara manual.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setSedangScan(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => { });
        }
      });

      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const cekFrame = async () => {
          if (!streamRef.current || !videoRef.current) return;
          try {
            const hasil = await detector.detect(videoRef.current);
            if (hasil.length > 0) {
              const digit = ekstrakKodeRoomDariQr(hasil[0].rawValue);
              if (digit.length === 6) {
                setKodeRoom(digit);
                setPesanScan(`QR terbaca: kode room ${formatEnamDigit(digit)}`);
                hentikanKamera();
                return;
              }
            }
          } catch {
            // lanjutkan pemindaian frame berikutnya
          }
          if (streamRef.current) window.setTimeout(cekFrame, 450);
        };
        window.setTimeout(cekFrame, 600);
      } else {
        setPesanScan(
          'Kamera aktif. Jika browser tidak membaca QR otomatis, ketik 6 digit kode di layar Smartboard.'
        );
      }
    } catch {
      setError('Izin kamera ditolak atau kamera tidak tersedia. Silakan ketik 6 digit kode room.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMemuat(true);
    try {
      const hasil = await gabungSesiSiswa(kodeRoom);
      hentikanKamera();
      const tujuan =
        hasil.sesi.template === 'rebut_sawah'
          ? `/siswa/sawah/${hasil.sesi.kode_room}`
          : `/siswa/main/${hasil.sesi.kode_room}`;
      navigate(tujuan, { state: { panggilan } });
    } catch (err) {
      setError(err.message || 'Gagal bergabung ke room.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <form className="m-join-wrap" onSubmit={handleSubmit} noValidate>
      <div className="m-join-top">
        <Link to="/siswa/beranda" className="m-btn-kembali-gelap">
          ← Beranda
        </Link>
        <span style={{ fontSize: 12, color: 'var(--arena-sub)' }}>
          {profilSiswa.kelasNama || 'Informatika 2024'}
        </span>
      </div>

      <div className="m-join-header">
        <div className="m-join-logo" aria-hidden="true">
          D
        </div>
        <h1 className="m-join-judul">DOLAN Arena</h1>
        <p className="m-join-sub">
          Masukkan kode yang tampil di smartboard kelas.
        </p>
      </div>

      {error !== '' && (
        <div className="dolan-alert-error" role="alert">
          {error}
        </div>
      )}

      {pesanScan !== '' && (
        <div className="sb-kotak-bahas" role="status">
          {pesanScan}
        </div>
      )}

      <div className="dolan-field">
        <label className="dolan-label" htmlFor="join-kode">
          Kode room
        </label>
        <input
          id="join-kode"
          type="text"
          inputMode="numeric"
          className="m-join-kode-input"
          placeholder="000 000"
          value={formatEnamDigit(kodeRoom)}
          onChange={(e) => setKodeRoom(e.target.value.replace(/\D/g, '').slice(0, 6))}
        />
      </div>

      <div className="dolan-field">
        <label className="dolan-label" htmlFor="join-nama">
          Nama panggilan
        </label>
        <input
          id="join-nama"
          type="text"
          className="login-input"
          placeholder="Masukkan nama panggilan"
          value={panggilan}
          onChange={(e) => setPanggilan(e.target.value)}
        />
      </div>

      {!sedangScan ? (
        <button
          type="button"
          className="m-btn-qr-outline"
          onClick={mulaiPindaiQr}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <path d="M14 14h3v3h-3zM19 19h2v2h-2z" />
          </svg>
          <span>Pindai QR di smartboard</span>
        </button>
      ) : (
        <div className="m-qr-scan-box">
          <video ref={videoRef} className="m-qr-video" muted playsInline />
          <button
            type="button"
            className="btn-sb-outline"
            onClick={hentikanKamera}
          >
            Tutup kamera
          </button>
        </div>
      )}

      <div className="dolan-spacer" />

      <button type="submit" disabled={memuat} className="btn-login-masuk">
        {memuat ? 'Menghubungkan…' : 'Masuk arena'}
      </button>
    </form>
  );
}
