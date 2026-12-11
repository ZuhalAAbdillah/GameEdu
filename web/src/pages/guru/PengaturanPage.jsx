import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import GambarQr from '../../components/guru/GambarQr.jsx';
import {
  ambilDaftarKelas,
  ambilDaftarKuis,
  ambilDaftarSesi,
  ambilDaftarSmartboard,
  tambahSmartboard,
  hapusSmartboard,
} from '../../services/api.js';
import { PRESET_TEMA } from '../../theme/tokens.js';

const KUNCI_PREFERENSI = 'dolan_preferensi_v1';

const PREFERENSI_AWAL = {
  durasiDefault: '30',
  modeDefault: 'latihan',
  tampilBahas: true,
  efekSuara: true,
  acakOpsi: false,
  autoLogoutMenit: '30',
  pengingatSesi: true,
  ringkasanEmail: false,
  hapusAkhirTahun: true,
};

function muatPreferensi() {
  try {
    const teks = localStorage.getItem(KUNCI_PREFERENSI);
    return teks ? { ...PREFERENSI_AWAL, ...JSON.parse(teks) } : PREFERENSI_AWAL;
  } catch {
    return PREFERENSI_AWAL;
  }
}

function formatAktif(waktu) {
  if (!waktu) return 'Siap dihubungkan';
  const teks = String(waktu);
  if (!/^\d{4}-\d{2}-\d{2}/.test(teks)) return `Aktif · ${teks}`;
  const d = new Date(teks);
  if (Number.isNaN(d.getTime())) return teks;
  return `Terakhir aktif ${new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)}`;
}

function ToggleSwitch({ id, checked, onChange }) {
  return (
    <label className="toggle-sakelar" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={onChange} />
      <span className="toggle-jalur" />
    </label>
  );
}

export default function PengaturanPage() {
  const { profilGuru, temaId, onUpdateProfil, onUpdateTema } = useOutletContext();
  const [nama, setNama] = useState(profilGuru.nama);
  const [email, setEmail] = useState(profilGuru.email || 'uli@unuha.ac.id');
  const [mapel, setMapel] = useState(profilGuru.mapel || 'Informatika');
  const [sekolah, setSekolah] = useState(profilGuru.sekolah || 'Universitas Nurul Huda');
  const [menyimpanProfil, setMenyimpanProfil] = useState(false);

  const [perangkat, setPerangkat] = useState([]);
  const [memuatSb, setMemuatSb] = useState(true);
  const [tampilPairing, setTampilPairing] = useState(false);
  const [namaRuangBaru, setNamaRuangBaru] = useState('');
  const [sbTerbaru, setSbTerbaru] = useState(null);
  const [idKonfirmasiPutus, setIdKonfirmasiPutus] = useState(null);
  const [kodeTersalin, setKodeTersalin] = useState(false);

  const [pref, setPref] = useState(() => muatPreferensi());
  const [sedangEkspor, setSedangEkspor] = useState(false);
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let aktif = true;
    ambilDaftarSmartboard()
      .then((daftar) => {
        if (!aktif) return;
        const list = Array.isArray(daftar) ? daftar : [];
        setPerangkat(list);
        if (list[0]) setSbTerbaru(list[0]);
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat daftar smartboard.');
      })
      .finally(() => {
        if (aktif) setMemuatSb(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  function ubahPref(kunci, nilai) {
    setPref((prev) => {
      const baru = { ...prev, [kunci]: nilai };
      try {
        localStorage.setItem(KUNCI_PREFERENSI, JSON.stringify(baru));
      } catch {
        // abaikan jika penyimpanan penuh
      }
      return baru;
    });
  }

  async function handleSimpanProfil(e) {
    e.preventDefault();
    if (!nama.trim()) {
      setError('Nama lengkap guru wajib diisi.');
      return;
    }
    setError('');
    setMenyimpanProfil(true);
    try {
      await onUpdateProfil({
        nama: nama.trim(),
        email: email.trim(),
        inisial: nama.trim().slice(0, 2).toUpperCase(),
        mapel: mapel.trim() || 'Informatika',
        sekolah: sekolah.trim() || 'Universitas Nurul Huda',
      });
      setPesan('Profil guru berhasil diperbarui dan tersimpan.');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan profil guru.');
    } finally {
      setMenyimpanProfil(false);
    }
  }

  async function handleBuatSmartboard(e) {
    e.preventDefault();
    setError('');
    try {
      const baru = await tambahSmartboard(
        namaRuangBaru.trim() || `Smartboard Lab Informatika ${perangkat.length + 1}`
      );
      setPerangkat((prev) => [baru, ...prev]);
      setSbTerbaru(baru);
      setNamaRuangBaru('');
      setPesan(
        `Kode pairing ${baru.kodePairing} dibuat untuk ${baru.nama}. Bisa langsung dipakai login Smartboard.`
      );
    } catch (err) {
      setError(err.message || 'Gagal membuat kode pairing smartboard.');
    }
  }

  async function handlePutusSmartboard(id) {
    setError('');
    try {
      await hapusSmartboard(id);
      setPerangkat((prev) => prev.filter((item) => item.id !== id));
      setIdKonfirmasiPutus(null);
      if (sbTerbaru?.id === id) setSbTerbaru(null);
      setPesan('Perangkat smartboard berhasil diputuskan.');
    } catch (err) {
      setError(err.message || 'Gagal memutuskan perangkat smartboard.');
    }
  }

  function handleSalinKode(kode) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(kode).catch(() => {});
    }
    setKodeTersalin(true);
    window.setTimeout(() => setKodeTersalin(false), 1800);
  }

  async function handleEksporDataKelas() {
    setSedangEkspor(true);
    setError('');
    try {
      const [kelas, kuis, sesi] = await Promise.all([
        ambilDaftarKelas(),
        ambilDaftarKuis(),
        ambilDaftarSesi(),
      ]);
      const payload = {
        aplikasi: 'DOLAN · GameEdu',
        dieksporPada: new Date().toISOString(),
        guru: profilGuru,
        kelas,
        kuis,
        sesi,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'backup_data_dolan_informatika.json';
      a.click();
      URL.revokeObjectURL(url);
      setPesan('Cadangan data kelas, kuis, dan sesi berhasil diunduh (JSON).');
    } catch (err) {
      setError(err.message || 'Gagal mengekspor data kelas.');
    } finally {
      setSedangEkspor(false);
    }
  }

  const kodePairingAktif = sbTerbaru?.kodePairing || perangkat[0]?.kodePairing || '';

  return (
    <div className="halaman-sub">
      <h1 className="sub-judul">Pengaturan</h1>

      {pesan !== '' && (
        <div className="banner-info" role="status" style={{ maxWidth: 820 }}>
          <span>{pesan}</span>
          <button
            type="button"
            className="banner-tutup"
            onClick={() => setPesan('')}
            aria-label="Tutup pesan"
          >
            ×
          </button>
        </div>
      )}

      {error !== '' && (
        <div className="pesan-error" role="alert" style={{ maxWidth: 820 }}>
          {error}
        </div>
      )}

      <div className="kolom-pengaturan-tunggal">
        {/* 1. Profil guru */}
        <section className="kartu-konten">
          <h2 className="judul-bagian">Profil guru</h2>
          <div className="profil-baris-atas">
            <div className="profil-avatar-besar">{profilGuru.inisial}</div>
            <div>
              <div className="sesi-nama-tebal" style={{ fontSize: 16 }}>
                {profilGuru.nama}
              </div>
              <div className="sub-ket">
                {profilGuru.mapel} · {profilGuru.sekolah}
              </div>
            </div>
          </div>

          <form className="form-pengaturan" onSubmit={handleSimpanProfil}>
            <div className="grid-dua-kolom">
              <div className="grup-input">
                <label className="label-form" htmlFor="set-nama">
                  Nama lengkap
                </label>
                <input
                  id="set-nama"
                  type="text"
                  className="input-putih"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                />
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="set-email">
                  Email
                </label>
                <input
                  id="set-email"
                  type="email"
                  className="input-putih"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="set-mapel">
                  Mapel utama
                </label>
                <select
                  id="set-mapel"
                  className="select-filter-putih"
                  value={mapel}
                  onChange={(e) => setMapel(e.target.value)}
                >
                  <option value="Informatika">Informatika</option>
                  <option value="Pemrograman Web">Pemrograman Web</option>
                  <option value="Basis Data">Basis Data</option>
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="set-sekolah">
                  Sekolah / Universitas
                </label>
                <input
                  id="set-sekolah"
                  type="text"
                  className="input-putih"
                  value={sekolah}
                  onChange={(e) => setSekolah(e.target.value)}
                />
              </div>
            </div>

            <div className="baris-aksi-kanan">
              <button
                type="submit"
                className="btn-utama-besar"
                disabled={menyimpanProfil}
              >
                {menyimpanProfil ? 'Menyimpan…' : 'Simpan profil'}
              </button>
            </div>
          </form>
        </section>

        {/* 2. Smartboard terhubung */}
        <section className="kartu-konten">
          <div className="daftar-soal-header">
            <h2 className="judul-bagian">Smartboard terhubung</h2>
            <button
              type="button"
              className="btn-pakai-sesi"
              onClick={() => setTampilPairing((prev) => !prev)}
            >
              {tampilPairing ? 'Tutup pairing' : 'Hubungkan smartboard'}
            </button>
          </div>

          {tampilPairing && (
            <div className="kotak-pairing-panel">
              {kodePairingAktif !== '' && (
                <div className="kotak-pairing kotak-pairing-qr">
                  <div className="qr-bungkus-mini">
                    <GambarQr
                      nilai={`DOLAN-PAIR:${kodePairingAktif}`}
                      ukuran={112}
                      label={`QR Pairing ${kodePairingAktif}`}
                    />
                  </div>
                  <div className="pairing-detail">
                    <div className="kode-pairing">{kodePairingAktif}</div>
                    <div className="pairing-rotasi">
                      Pindai QR atau ketik kode di halaman login Smartboard.
                    </div>
                    <button
                      type="button"
                      className="btn-tabel-putih"
                      onClick={() => handleSalinKode(kodePairingAktif)}
                    >
                      {kodeTersalin ? 'Kode tersalin ✓' : 'Salin kode'}
                    </button>
                  </div>
                </div>
              )}

              <form className="baris-tambah-siswa" onSubmit={handleBuatSmartboard}>
                <input
                  type="text"
                  className="input-putih"
                  style={{ flex: 1 }}
                  placeholder="Nama ruangan smartboard baru (mis. Lab Informatika 2)"
                  value={namaRuangBaru}
                  onChange={(e) => setNamaRuangBaru(e.target.value)}
                />
                <button type="submit" className="btn-toolbar-biru">
                  Buat kode baru
                </button>
              </form>
            </div>
          )}

          {memuatSb ? (
            <p className="teks-kosong">Memuat daftar perangkat smartboard…</p>
          ) : perangkat.length === 0 ? (
            <p className="teks-kosong">Belum ada smartboard yang terhubung.</p>
          ) : (
            <div className="daftar-perangkat-list">
              {perangkat.map((p) => {
                const sedangKonfirmasi = idKonfirmasiPutus === p.id;
                return (
                  <div key={p.id} className="perangkat-baris">
                    <div className="perangkat-info-kiri">
                      <div className="perangkat-ikon-kotak" aria-hidden="true">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                        >
                          <rect x="3" y="4" width="18" height="12" rx="2" />
                          <path d="M8 20h8M12 16v4" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div>
                        <div className="sesi-nama-tebal">
                          {p.nama}{' '}
                          <span className="kode-sb-pill">{p.kodePairing}</span>
                        </div>
                        <div className="status-akun-aktif">
                          {formatAktif(p.terakhirAktif)}
                        </div>
                      </div>
                    </div>

                    {sedangKonfirmasi ? (
                      <div className="tabel-aksi-baris">
                        <button
                          type="button"
                          className="btn-bahaya-kecil"
                          onClick={() => handlePutusSmartboard(p.id)}
                        >
                          Ya, putuskan
                        </button>
                        <button
                          type="button"
                          className="btn-tabel-putih"
                          onClick={() => setIdKonfirmasiPutus(null)}
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn-tabel-hapus"
                        onClick={() => setIdKonfirmasiPutus(p.id)}
                      >
                        Putuskan
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Preferensi game */}
        <section className="kartu-konten">
          <h2 className="judul-bagian">Preferensi game</h2>
          <div className="grid-dua-kolom">
            <div className="grup-input">
              <label className="label-form" htmlFor="pref-durasi">
                Durasi default per soal
              </label>
              <select
                id="pref-durasi"
                className="select-filter-putih"
                value={pref.durasiDefault}
                onChange={(e) => ubahPref('durasiDefault', e.target.value)}
              >
                <option value="20">20 detik</option>
                <option value="30">30 detik</option>
                <option value="45">45 detik</option>
              </select>
            </div>
            <div className="grup-input">
              <label className="label-form" htmlFor="pref-mode">
                Mode default
              </label>
              <select
                id="pref-mode"
                className="select-filter-putih"
                value={pref.modeDefault}
                onChange={(e) => ubahPref('modeDefault', e.target.value)}
              >
                <option value="latihan">Latihan (semua main sampai akhir)</option>
                <option value="arena">Arena (kompetitif)</option>
              </select>
            </div>
          </div>

          <div className="baris-toggle">
            <div>
              <div className="sesi-nama-tebal">Tampilkan pembahasan</div>
              <div className="sub-ket">Muncul di smartboard setelah jawaban dibuka</div>
            </div>
            <ToggleSwitch
              id="tgl-bahas"
              checked={pref.tampilBahas}
              onChange={(e) => ubahPref('tampilBahas', e.target.checked)}
            />
          </div>

          <div className="baris-toggle">
            <div>
              <div className="sesi-nama-tebal">Efek suara di smartboard</div>
              <div className="sub-ket">Bunyi hitung mundur dan penanda jawaban benar</div>
            </div>
            <ToggleSwitch
              id="tgl-suara"
              checked={pref.efekSuara}
              onChange={(e) => ubahPref('efekSuara', e.target.checked)}
            />
          </div>

          <div className="baris-toggle">
            <div>
              <div className="sesi-nama-tebal">Acak urutan opsi jawaban</div>
              <div className="sub-ket">Posisi A–D diacak untuk tiap sesi baru</div>
            </div>
            <ToggleSwitch
              id="tgl-acak"
              checked={pref.acakOpsi}
              onChange={(e) => ubahPref('acakOpsi', e.target.checked)}
            />
          </div>
        </section>

        {/* 4. Keamanan, tema & notifikasi */}
        <section className="kartu-konten">
          <h2 className="judul-bagian">Keamanan, tema &amp; notifikasi</h2>

          <div className="grup-input">
            <label className="label-form" htmlFor="set-autologout">
              Keluar otomatis di smartboard
            </label>
            <select
              id="set-autologout"
              className="select-filter-putih"
              style={{ maxWidth: 300 }}
              value={pref.autoLogoutMenit}
              onChange={(e) => ubahPref('autoLogoutMenit', e.target.value)}
            >
              <option value="15">15 menit tidak aktif</option>
              <option value="30">30 menit tidak aktif</option>
              <option value="60">60 menit tidak aktif</option>
            </select>
          </div>

          <div className="grup-input">
            <span className="label-form">Tema warna dashboard</span>
            <div className="baris-tema">
              {PRESET_TEMA.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={temaId === t.id ? 'btn-tema btn-tema-aktif' : 'btn-tema'}
                  onClick={() => onUpdateTema(t.id)}
                >
                  <span
                    className="bulat-warna"
                    style={{ background: t.aksen }}
                    aria-hidden="true"
                  />
                  <span>{t.nama}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="baris-toggle">
            <div>
              <div className="sesi-nama-tebal">Pengingat sebelum sesi terjadwal</div>
              <div className="sub-ket">Notifikasi 15 menit sebelum jadwal kelas dimulai</div>
            </div>
            <ToggleSwitch
              id="tgl-ingat"
              checked={pref.pengingatSesi}
              onChange={(e) => ubahPref('pengingatSesi', e.target.checked)}
            />
          </div>

          <div className="baris-toggle">
            <div>
              <div className="sesi-nama-tebal">Ringkasan mingguan lewat email</div>
              <div className="sub-ket">Rekap capaian Bloom tiap akhir pekan</div>
            </div>
            <ToggleSwitch
              id="tgl-email"
              checked={pref.ringkasanEmail}
              onChange={(e) => ubahPref('ringkasanEmail', e.target.checked)}
            />
          </div>
        </section>

        {/* 5. Data dan privasi */}
        <section className="kartu-konten kartu-privasi-bahaya">
          <h2 className="judul-bagian">Data dan privasi</h2>
          <p className="sub-ket">
            Sesuai prinsip perlindungan data pribadi (UU PDP), data nilai dan aktivitas
            siswa hanya digunakan untuk evaluasi pembelajaran dan tidak dibagikan ke pihak ketiga.
          </p>

          <div className="baris-toggle">
            <div>
              <div className="sesi-nama-tebal">Hapus data siswa di akhir tahun ajaran</div>
              <div className="sub-ket">Arsipkan otomatis saat semester berganti</div>
            </div>
            <ToggleSwitch
              id="tgl-pdp"
              checked={pref.hapusAkhirTahun}
              onChange={(e) => ubahPref('hapusAkhirTahun', e.target.checked)}
            />
          </div>

          <div className="sesi-aksi">
            <button
              type="button"
              className="btn-toolbar-putih"
              disabled={sedangEkspor}
              onClick={handleEksporDataKelas}
            >
              {sedangEkspor ? 'Menyiapkan unduhan…' : 'Ekspor data kelas'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
