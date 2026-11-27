import { useEffect, useState } from 'react';
import GambarQr from './GambarQr.jsx';
import {
  KODE_PAIRING_VALID,
  validasiLoginGuru,
  validasiKodePairing,
} from '../lib/auth.js';
import { buatPayloadPairing } from '../lib/qr.js';

export default function HalamanLogin({ onLoginBerhasil, onBukaPortalSiswa }) {
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [tampilSandi, setTampilSandi] = useState(false);
  const [autoLogout, setAutoLogout] = useState(true);
  const [pesanError, setPesanError] = useState('');

  const [indeksKode, setIndeksKode] = useState(0);
  const [sisaDetik, setSisaDetik] = useState(60);
  const [kodeInput, setKodeInput] = useState('');
  const [errorPairing, setErrorPairing] = useState('');

  useEffect(() => {
    const idTimer = window.setInterval(() => {
      setSisaDetik((prev) => {
        if (prev <= 1) {
          setIndeksKode((idx) => (idx + 1) % KODE_PAIRING_VALID.length);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(idTimer);
  }, []);

  const kodeAktif = KODE_PAIRING_VALID[indeksKode];

  function handleSubmitAkun(e) {
    e.preventDefault();
    const hasil = validasiLoginGuru(email, sandi);
    if (!hasil.ok) {
      setPesanError(hasil.error);
      return;
    }
    setPesanError('');
    onLoginBerhasil({
      email: hasil.akun.email,
      profil: hasil.akun.profil,
      autoLogout,
      metode: 'akun',
    });
  }

  function handleSubmitPairing(e) {
    e.preventDefault();
    const hasil = validasiKodePairing(kodeInput);
    if (!hasil.ok) {
      setErrorPairing(hasil.error);
      return;
    }
    setErrorPairing('');
    onLoginBerhasil({
      email: hasil.akun.email,
      profil: hasil.akun.profil,
      autoLogout: true,
      metode: `pairing (${hasil.kode})`,
    });
  }

  return (
    <div className="halaman-login">
      <div className="login-kontainer">
        <header className="login-topbar">
          <div className="login-brand">
            <div className="login-brand-logo" aria-hidden="true">
              <span className="brand-dot-terang" />
              <span className="brand-dot-lembut" />
              <span className="brand-dot-lembut" />
              <span className="brand-dot-terang" />
            </div>
            <div>
              <div className="login-brand-nama">GameEdu</div>
              <div className="login-brand-sub">Kelompok ZB · Platform Game Edukasi</div>
            </div>
          </div>

          <div className="login-topbar-kanan">
            <span className="login-ruang">Smartboard · Lab Informatika 1</span>
            <button
              type="button"
              className="btn-login-siswa"
              onClick={onBukaPortalSiswa}
            >
              Portal Siswa (DOLAN) →
            </button>
          </div>
        </header>

        <h1 className="login-judul">Masuk sebagai guru</h1>

        <div className="login-grid">
          <section className="login-kartu login-kartu-qr" aria-labelledby="h-qr">
            <div className="login-qr-kotak">
              <GambarQr
                nilai={buatPayloadPairing(kodeAktif)}
                ukuran={216}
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
                    placeholder="Masukkan kode 6 karakter"
                    value={kodeInput}
                    onChange={(e) => setKodeInput(e.target.value)}
                  />
                  <button type="submit" className="btn-login-pairing">
                    Verifikasi Kode
                  </button>
                </div>
              </form>
            </div>
          </section>

          <section className="login-kartu login-kartu-form" aria-labelledby="h-form">
            <h2 id="h-form" className="login-form-judul">
              Masuk dengan akun
            </h2>

            <form className="login-form" onSubmit={handleSubmitAkun} noValidate>
              {pesanError !== '' && (
                <div className="dolan-alert-error" role="alert">
                  {pesanError}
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
                  placeholder="nama@sekolah.sch.id"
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
                    placeholder="Masukkan kata sandi"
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

              <button type="submit" className="btn-dolan-oranye btn-login-masuk">
                Masuk
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
