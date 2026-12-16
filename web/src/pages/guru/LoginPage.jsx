import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GambarQr from '../../components/guru/GambarQr.jsx';
import {
  ambilPairingAktif,
  loginGuru,
  pairingSmartboard,
} from '../../services/api.js';

export default function LoginPage({ tujuanAkun = '/guru' }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [tampilSandi, setTampilSandi] = useState(false);
  const [autoLogout, setAutoLogout] = useState(true);
  const [errorAkun, setErrorAkun] = useState('');
  const [memuat, setMemuat] = useState(false);

  const [infoSmartboard, setInfoSmartboard] = useState({
    nama: 'Lab Informatika 1',
    kodePairing: '---',
  });
  const [sisaDetik, setSisaDetik] = useState(60);
  const [bukaFormPairing, setBukaFormPairing] = useState(false);
  const [kodeInput, setKodeInput] = useState('');
  const [errorPairing, setErrorPairing] = useState('');

  useEffect(() => {
    let aktif = true;
    const muatPairing = () => {
      ambilPairingAktif()
        .then((sb) => {
          if (aktif && sb?.kodePairing) {
            setInfoSmartboard({
              nama: sb.nama || 'Lab Informatika 1',
              kodePairing: sb.kodePairing,
            });
          }
        })
        .catch(() => {
          // biarkan kode kosong bila API belum siap
        });
    };
    muatPairing();

    const idTimer = window.setInterval(() => {
      setSisaDetik((prev) => {
        if (prev <= 1) {
          muatPairing();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      aktif = false;
      window.clearInterval(idTimer);
    };
  }, []);

  const kodeAktif = infoSmartboard.kodePairing;

  async function handleSubmitAkun(e) {
    e.preventDefault();
    setErrorAkun('');
    setMemuat(true);
    try {
      await loginGuru(email, sandi);
      navigate(tujuanAkun, { replace: true });
    } catch (err) {
      setErrorAkun(err.message);
    } finally {
      setMemuat(false);
    }
  }

  async function handleSubmitPairing(e) {
    e.preventDefault();
    setErrorPairing('');
    try {
      await pairingSmartboard(kodeInput);
      navigate('/arena/beranda', { replace: true });
    } catch (err) {
      setErrorPairing(err.message);
    }
  }

  return (
    <div className="halaman-login">
      <div className="login-kontainer">
        <header className="login-topbar">
          <div className="login-brand">
            <div className="login-brand-logo" aria-hidden="true">
              D
            </div>
            <span className="login-brand-nama">DOLAN Arena</span>
          </div>

          <div className="login-topbar-kanan">
            <span className="login-ruang">{infoSmartboard.nama}</span>
          </div>
        </header>

        <h1 className="login-judul">Masuk sebagai guru</h1>

        <div className="login-grid">
          <section className="login-kartu login-kartu-qr" aria-labelledby="h-qr">
            <div className="login-qr-kotak">
              <GambarQr
                nilai={`DOLAN-PAIR:${kodeAktif}`}
                ukuran={192}
                label={`Kode QR pairing ${kodeAktif}`}
              />
            </div>

            <div className="login-qr-info">
              <div className="login-tag-saran">Disarankan</div>
              <h2 id="h-qr" className="login-subjudul">
                Pindai dari HP atau laptop
              </h2>
              <p className="login-deskripsi">
                Buka dashboard guru, pilih <strong>Hubungkan smartboard</strong>, lalu
                pindai kode ini. Kata sandi tidak perlu diketik di layar kelas.
              </p>

              <div className="login-kode-baris">
                <span className="login-kode-label">Atau masukkan kode</span>
                <span className="login-kode-nilai">{kodeAktif}</span>
              </div>

              <div className="login-rotasi">
                Kode berganti setiap 60 detik (sisa {sisaDetik} detik).
              </div>

              {!bukaFormPairing ? (
                <button
                  type="button"
                  className="login-pairing-trigger"
                  onClick={() => setBukaFormPairing(true)}
                >
                  Masukkan kode pairing manual →
                </button>
              ) : (
                <form className="login-pairing-form" onSubmit={handleSubmitPairing}>
                  {errorPairing !== '' && (
                    <div className="dolan-alert-error" role="alert">
                      {errorPairing}
                    </div>
                  )}
                  <div className="login-pairing-baris">
                    <input
                      id="input-kode-pairing"
                      name="kodePairing"
                      type="text"
                      className="login-input login-input-pairing"
                      placeholder="Masukkan kode pairing (XXX-XXX)"
                      value={kodeInput}
                      onChange={(e) => setKodeInput(e.target.value)}
                    />
                    <button type="submit" className="btn-sb-oranye">
                      Hubungkan
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

          <section className="login-kartu login-kartu-form" aria-labelledby="h-form">
            <h2 id="h-form" className="login-form-judul">
              Masuk dengan akun
            </h2>

            <form className="login-form" onSubmit={handleSubmitAkun} noValidate>
              {errorAkun !== '' && (
                <div className="dolan-alert-error" role="alert">
                  {errorAkun}
                </div>
              )}

              <div className="dolan-field">
                <label className="dolan-label" htmlFor="login-email">
                  Email guru
                </label>
                <input
                  id="login-email"
                  name="emailGuru"
                  type="email"
                  autoComplete="username"
                  className="login-input"
                  placeholder="nama@institusi.ac.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="dolan-field">
                <label className="dolan-label" htmlFor="login-pw">
                  Kata sandi
                </label>
                <div className="login-pw-bungkus">
                  <input
                    id="login-pw"
                    name="kataSandi"
                    type={tampilSandi ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="login-input"
                    placeholder="••••••••"
                    value={sandi}
                    onChange={(e) => setSandi(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-lihat-sandi"
                    onClick={() => setTampilSandi((prev) => !prev)}
                  >
                    {tampilSandi ? 'Sembunyi' : 'Lihat'}
                  </button>
                </div>
              </div>

              <label className="login-checkbox" htmlFor="login-auto">
                <input
                  id="login-auto"
                  name="autoLogout"
                  type="checkbox"
                  checked={autoLogout}
                  onChange={(e) => setAutoLogout(e.target.checked)}
                />
                <span>Keluar otomatis setelah 30 menit tidak aktif</span>
              </label>

              <div className="dolan-spacer" />

              <button
                type="submit"
                disabled={memuat}
                className="btn-login-masuk"
              >
                {memuat ? 'Memverifikasi…' : 'Masuk'}
              </button>
            </form>
          </section>
        </div>

        <footer className="login-footer-bantuan">
          <span>DOLAN · GameEdu — Prodi Informatika, Universitas Nurul Huda</span>
          <div className="login-footer-tautan">
            {tujuanAkun === '/guru' ? (
              <Link to="/arena">Mode Smartboard →</Link>
            ) : (
              <Link to="/login">← Dashboard Guru</Link>
            )}
            <Link to="/siswa">Aplikasi Siswa (HP) →</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
