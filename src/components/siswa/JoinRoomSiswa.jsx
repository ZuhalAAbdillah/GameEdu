import { useState } from 'react';
import { cariSesiByKode } from '../../lib/kuis.js';
import PemindaiQr from './PemindaiQr.jsx';

export default function JoinRoomSiswa({
  daftarSesi,
  siswaAktif,
  kodeAwal = '',
  infoAwal = '',
  bukaScannerAwal = false,
  onMasukArena,
  onBukaBeranda,
}) {
  const [kodeRoom, setKodeRoom] = useState(kodeAwal);
  const [pesanError, setPesanError] = useState('');
  const [infoQr, setInfoQr] = useState(infoAwal);
  const [tampilScanner, setTampilScanner] = useState(bukaScannerAwal);

  function handleTerpindaiQr(kodeHasil) {
    setTampilScanner(false);
    setKodeRoom(kodeHasil);
    setInfoQr('');

    const sesiCocok = cariSesiByKode(daftarSesi, kodeHasil);
    if (!sesiCocok) {
      setPesanError(
        `Kode room ${kodeHasil} tidak ditemukan. Periksa QR pada Smartboard kelas Anda.`
      );
      return;
    }

    if (sesiCocok.kelas !== siswaAktif.kelas) {
      setPesanError(
        `Sesi ini khusus kelas ${sesiCocok.kelas}. Akun Anda terdaftar di kelas ${siswaAktif.kelas}.`
      );
      return;
    }

    setPesanError('');
    onMasukArena({ sesi: sesiCocok });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const kodeBersih = kodeRoom.trim();
    if (!kodeBersih) {
      setPesanError('Masukkan kode room 6 digit atau pindai QR di Smartboard.');
      return;
    }

    const sesiCocok = cariSesiByKode(daftarSesi, kodeBersih);
    if (!sesiCocok) {
      setPesanError(
        'Kode room tidak ditemukan. Periksa kode pada Smartboard kelas Anda.'
      );
      return;
    }

    if (sesiCocok.kelas !== siswaAktif.kelas) {
      setPesanError(
        `Sesi ini khusus kelas ${sesiCocok.kelas}. Akun Anda terdaftar di kelas ${siswaAktif.kelas}.`
      );
      return;
    }

    setPesanError('');
    onMasukArena({ sesi: sesiCocok });
  }

  return (
    <div className="dolan-gelap">
      <div className="dolan-top-bar">
        <button type="button" className="btn-dolan-link" onClick={onBukaBeranda}>
          ← Beranda siswa
        </button>
        <span className="dolan-pill-nis">NIS {siswaAktif.nis}</span>
      </div>

      <div className="dolan-join-header">
        <div className="dolan-join-badge">D</div>
        <h1 className="dolan-join-judul">DOLAN Arena</h1>
        <p className="dolan-join-sub">
          Masukkan kode atau pindai QR yang tampil di smartboard kelas.
        </p>
      </div>

      <form className="dolan-join-form" onSubmit={handleSubmit} noValidate>
        {pesanError !== '' && (
          <div className="dolan-alert-error" role="alert">
            {pesanError}
          </div>
        )}
        {infoQr !== '' && (
          <div className="dolan-alert-info" role="status">
            {infoQr}
          </div>
        )}

        <div className="dolan-identitas-terkunci">
          <div>
            <div className="dolan-identitas-label">Peserta terverifikasi</div>
            <div className="dolan-identitas-nama">{siswaAktif.nama}</div>
            <div className="dolan-identitas-sub">
              {siswaAktif.kelas} · NIS {siswaAktif.nis}
            </div>
          </div>
          <span className="dolan-badge-verif">Terkunci</span>
        </div>

        <div className="dolan-field">
          <label htmlFor="dolan-kode" className="dolan-label">
            Kode room
          </label>
          <input
            id="dolan-kode"
            name="kodeRoom"
            inputMode="numeric"
            className="dolan-input-kode"
            value={kodeRoom}
            onChange={(e) => setKodeRoom(e.target.value)}
            placeholder="000 000"
          />
        </div>

        <button
          type="button"
          className="btn-dolan-qr"
          onClick={() => setTampilScanner(true)}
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
          <span>Pindai QR di smartboard</span>
        </button>

        <div className="dolan-spacer" />

        <button type="submit" className="btn-dolan-oranye">
          Masuk arena
        </button>
      </form>

      {tampilScanner && (
        <PemindaiQr
          mode="room"
          onTerpindai={handleTerpindaiQr}
          onTutup={() => setTampilScanner(false)}
        />
      )}
    </div>
  );
}
