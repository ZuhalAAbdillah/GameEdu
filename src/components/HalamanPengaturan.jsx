import { useEffect, useState } from 'react';
import { PRESET_TEMA } from '../lib/dataAwal.js';
import { KODE_PAIRING_VALID } from '../lib/auth.js';
import { buatPayloadPairing } from '../lib/qr.js';
import GambarQr from './GambarQr.jsx';

export default function HalamanPengaturan({
  profilGuru,
  temaAktifId,
  onSimpanProfil,
  onUbahTema,
}) {
  const [nama, setNama] = useState(profilGuru.nama);
  const [inisial, setInisial] = useState(profilGuru.inisial);
  const [mapel, setMapel] = useState(profilGuru.mapel);
  const [sekolah, setSekolah] = useState(profilGuru.sekolah);

  const [indeksKode, setIndeksKode] = useState(0);
  const [sisaRotasi, setSisaRotasi] = useState(60);
  const [autoLogout, setAutoLogout] = useState(true);

  useEffect(() => {
    const idTimer = window.setInterval(() => {
      setSisaRotasi((prev) => {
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

  function handleSubmitProfil(e) {
    e.preventDefault();
    const namaBersih = nama.trim();
    if (!namaBersih) return;
    onSimpanProfil({
      nama: namaBersih,
      inisial: (inisial.trim() || namaBersih.slice(0, 2)).toUpperCase().slice(0, 2),
      mapel: mapel.trim() || 'Informatika',
      sekolah: sekolah.trim() || 'Universitas Nurul Huda',
    });
  }

  function handleGantiKode() {
    setIndeksKode((prev) => (prev + 1) % KODE_PAIRING_VALID.length);
    setSisaRotasi(60);
  }

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Pengaturan</h1>
          <p className="sub-ket">
            Atur identitas guru, tema tampilan dashboard, dan pairing smartboard ruang kelas.
          </p>
        </div>
      </div>

      <div className="grid-dua-kolom">
        <section className="kartu-konten">
          <h2 className="judul-bagian">Profil guru</h2>
          <form className="form-pengaturan" onSubmit={handleSubmitProfil}>
            <div className="grup-input">
              <label className="label-form" htmlFor="set-nama">
                Nama guru
              </label>
              <input
                id="set-nama"
                name="namaGuru"
                type="text"
                className="input-cari"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="set-inisial">
                Inisial avatar (2 huruf)
              </label>
              <input
                id="set-inisial"
                name="inisialGuru"
                type="text"
                maxLength={2}
                className="input-cari"
                value={inisial}
                onChange={(e) => setInisial(e.target.value)}
              />
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="set-mapel">
                Mata pelajaran
              </label>
              <input
                id="set-mapel"
                name="mapelGuru"
                type="text"
                className="input-cari"
                value={mapel}
                onChange={(e) => setMapel(e.target.value)}
              />
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="set-sekolah">
                Nama sekolah
              </label>
              <input
                id="set-sekolah"
                name="sekolahGuru"
                type="text"
                className="input-cari"
                value={sekolah}
                onChange={(e) => setSekolah(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-utama">
              Simpan profil
            </button>
          </form>
        </section>

        <div className="kolom-pengaturan-kanan">
          <section className="kartu-konten">
            <h2 className="judul-bagian">Tema warna dashboard</h2>
            <p className="sub-ket">
              Sesuaikan warna aksen utama sebagai identitas visual Kelompok ZB.
            </p>
            <div className="baris-tema">
              {PRESET_TEMA.map((t) => {
                const aktif = temaAktifId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={aktif ? 'btn-tema btn-tema-aktif' : 'btn-tema'}
                    onClick={() => onUbahTema(t.id)}
                  >
                    <span
                      className="bulat-warna"
                      style={{ background: t.aksen }}
                      aria-hidden="true"
                    />
                    <span>{t.nama}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="kartu-konten">
            <h2 className="judul-bagian">Hubungkan smartboard</h2>
            <p className="sub-ket">
              Pindai QR atau masukkan kode pairing ini di Smartboard agar kata sandi guru tidak
              diketik di depan kelas.
            </p>
            <div className="kotak-pairing kotak-pairing-qr">
              <div className="qr-bungkus-mini">
                <GambarQr
                  nilai={buatPayloadPairing(kodeAktif)}
                  ukuran={112}
                  label={`QR Pairing Smartboard ${kodeAktif}`}
                />
              </div>
              <div className="pairing-detail">
                <div className="kode-pairing">{kodeAktif}</div>
                <div className="pairing-rotasi">
                  Berganti otomatis dalam {sisaRotasi} detik
                </div>
                <button type="button" className="btn-edit" onClick={handleGantiKode}>
                  Buat kode baru
                </button>
              </div>
            </div>
            <label className="cek-autologout">
              <input
                id="cek-autologout"
                name="autoLogout"
                type="checkbox"
                checked={autoLogout}
                onChange={(e) => setAutoLogout(e.target.checked)}
              />
              <span>Keluar otomatis di smartboard setelah 30 menit tidak aktif</span>
            </label>
          </section>

          <section className="kartu-konten">
            <h2 className="judul-bagian">Keamanan &amp; penyimpanan</h2>
            <p className="sub-ket">
              Seluruh perubahan bank soal, sesi game, daftar kelas, dan kartu akses siswa
              tersimpan otomatis secara lokal di peramban. Siswa hanya dapat masuk ke DOLAN
              memakai NIS &amp; PIN atau Kartu QR yang terdaftar di menu <strong>Kelas &amp; siswa</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
