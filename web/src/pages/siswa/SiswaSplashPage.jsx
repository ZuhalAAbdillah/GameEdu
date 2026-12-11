import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ambilSesiSiswa, masukSiswa } from '../../services/api.js';

export default function SiswaSplashPage() {
  const navigate = useNavigate();
  const [kodeKelas, setKodeKelas] = useState('');
  const [nis, setNis] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState('');

  if (ambilSesiSiswa()) {
    return <Navigate to="/siswa/beranda" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMemuat(true);
    try {
      await masukSiswa(kodeKelas, nis);
      navigate('/siswa/beranda', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk ke kelas.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div className="m-viewport">
      <div className="m-phone m-phone-biru">
        <div className="m-splash">
          <div className="m-splash-dekor m-splash-dekor-1" aria-hidden="true" />
          <div className="m-splash-dekor m-splash-dekor-2" aria-hidden="true" />
          <div className="m-splash-dekor m-splash-dekor-3" aria-hidden="true" />
          <div className="m-splash-dekor m-splash-dekor-4" aria-hidden="true" />

          <div className="m-splash-atas">
            <div className="m-splash-logo" aria-hidden="true">
              <span className="m-logo-tile m-logo-a" />
              <span className="m-logo-tile m-logo-b">★</span>
              <span className="m-logo-tile m-logo-c" />
              <span className="m-logo-tile m-logo-d" />
            </div>
            <h1 className="m-splash-nama">DOLAN</h1>
            <p className="m-splash-sub">
              Digital Olah Logika
              <br />
              Ajar Nusantara
            </p>
            <span className="m-splash-pill">Main sambil mikir</span>
          </div>

          <form className="m-splash-form-kartu" onSubmit={handleSubmit} noValidate>
            {error !== '' && (
              <div className="m-splash-error" role="alert">
                {error}
              </div>
            )}

            <div>
              <label className="m-splash-label" htmlFor="siswa-kode-kelas">
                Kode kelas
              </label>
              <input
                id="siswa-kode-kelas"
                type="text"
                className="m-splash-input"
                placeholder="Masukkan kode kelas"
                value={kodeKelas}
                onChange={(e) => setKodeKelas(e.target.value.toUpperCase())}
              />
            </div>

            <div>
              <label className="m-splash-label" htmlFor="siswa-nis">
                NIM / NIS
              </label>
              <input
                id="siswa-nis"
                type="text"
                inputMode="numeric"
                className="m-splash-input"
                placeholder="Masukkan NIM/NIS terdaftar"
                value={nis}
                onChange={(e) => setNis(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={memuat}
              className="m-btn-putih-penuh"
            >
              {memuat ? 'Memverifikasi…' : 'Masuk kelas'}
            </button>
          </form>

          <footer className="m-splash-bawah">
            <div className="m-splash-unuha-badge">UNUHA</div>
            <div>Dikembangkan oleh</div>
            <strong>Prodi Informatika · Universitas Nurul Huda</strong>
            <Link to="/login" className="m-splash-link-guru">
              Masuk sebagai Guru / Smartboard →
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
