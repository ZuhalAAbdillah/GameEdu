import { useState } from 'react';
import { validasiLoginSiswa } from '../../lib/auth.js';
import PemindaiQr from './PemindaiQr.jsx';

export default function LoginSiswa({
  daftarKelas,
  kodeRoomTertunda = '',
  errorAwal = '',
  bukaScannerAwal = false,
  onLoginBerhasil,
  onKembaliSplash,
  onBukaPortalGuru,
}) {
  const [nis, setNis] = useState('');
  const [pin, setPin] = useState('');
  const [tampilPin, setTampilPin] = useState(false);
  const [pesanError, setPesanError] = useState(errorAwal);
  const [tampilScanner, setTampilScanner] = useState(bukaScannerAwal);

  function handleSubmit(e) {
    e.preventDefault();
    const hasil = validasiLoginSiswa(daftarKelas, nis, pin);
    if (!hasil.ok) {
      setPesanError(hasil.error);
      return;
    }
    setPesanError('');
    onLoginBerhasil(hasil.siswa);
  }

  function handleTerpindaiKartu(kredensial) {
    setTampilScanner(false);
    const hasil = validasiLoginSiswa(
      daftarKelas,
      kredensial?.nis,
      kredensial?.pin
    );
    if (!hasil.ok) {
      setPesanError(
        'Kartu QR tidak terdaftar atau sudah tidak aktif. Minta kartu akses baru ke guru.'
      );
      return;
    }
    setPesanError('');
    onLoginBerhasil(hasil.siswa);
  }

  return (
    <div className="dolan-gelap">
      <div className="dolan-top-bar">
        <button
          type="button"
          className="btn-dolan-link"
          onClick={onKembaliSplash}
        >
          ← Kembali
        </button>
        <button
          type="button"
          className="btn-dolan-link"
          onClick={onBukaPortalGuru}
        >
          Portal Guru
        </button>
      </div>

      <div className="dolan-join-header">
        <div className="dolan-join-badge">D</div>
        <h1 className="dolan-join-judul">Masuk Akun Siswa</h1>
        <p className="dolan-join-sub">
          Masuk dengan NIS &amp; PIN pribadi atau pindai QR Kartu Siswa dari guru
          agar akun tidak dimasuki siswa lain.
        </p>
      </div>

      <form className="dolan-join-form" onSubmit={handleSubmit} noValidate>
        {kodeRoomTertunda !== '' && (
          <div className="dolan-alert-info" role="status">
            Masuk terlebih dahulu untuk bergabung ke Room{' '}
            <strong>{kodeRoomTertunda}</strong>.
          </div>
        )}

        {pesanError !== '' && (
          <div className="dolan-alert-error" role="alert">
            {pesanError}
          </div>
        )}

        <div className="dolan-field">
          <label htmlFor="siswa-nis" className="dolan-label">
            NIM / NIS Siswa
          </label>
          <input
            id="siswa-nis"
            name="nisSiswa"
            type="text"
            inputMode="numeric"
            autoComplete="username"
            className="dolan-input"
            placeholder="Masukkan NIM / NIS Anda"
            value={nis}
            onChange={(e) => setNis(e.target.value)}
          />
        </div>

        <div className="dolan-field">
          <label htmlFor="siswa-pin" className="dolan-label">
            PIN Akses
          </label>
          <div className="login-pw-bungkus">
            <input
              id="siswa-pin"
              name="pinSiswa"
              type={tampilPin ? 'text' : 'password'}
              inputMode="numeric"
              autoComplete="current-password"
              className="dolan-input"
              placeholder="Masukkan PIN dari guru"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
            <button
              type="button"
              className="btn-lihat-sandi"
              onClick={() => setTampilPin((prev) => !prev)}
            >
              {tampilPin ? 'Sembunyi' : 'Lihat'}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-dolan-oranye">
          Masuk ke DOLAN
        </button>

        <div className="dolan-pemisah-login">
          <span>atau</span>
        </div>

        <button
          type="button"
          className="btn-dolan-qr"
          onClick={() => {
            setPesanError('');
            setTampilScanner(true);
          }}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h3v-3" />
          </svg>
          <span>Masuk dengan QR Kartu Siswa</span>
        </button>
      </form>

      {tampilScanner && (
        <PemindaiQr
          mode="login-siswa"
          onTerpindai={handleTerpindaiKartu}
          onTutup={() => setTampilScanner(false)}
        />
      )}
    </div>
  );
}
