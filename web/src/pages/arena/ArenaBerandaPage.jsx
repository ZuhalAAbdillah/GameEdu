import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ModalQrRoom from '../../components/guru/ModalQrRoom.jsx';
import {
  ambilSesiGuru,
  ambilDaftarSesi,
  ambilDaftarKelas,
  ambilDaftarKuis,
  keluarGuru,
  ubahStatusSesi,
} from '../../services/api.js';

function formatWaktuRingkas(jadwal) {
  if (!jadwal) return 'Selesai';
  const teks = String(jadwal);
  if (!/^\d{4}-\d{2}-\d{2}/.test(teks)) return teks;
  const tgl = new Date(teks);
  if (Number.isNaN(tgl.getTime())) return teks;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(tgl);
}

function labelTemplate(template) {
  return template === 'rebut_sawah' ? 'Territory Grid' : 'Speed Clash';
}

function kelasBadge(template, idx) {
  if (template === 'rebut_sawah') return 'sb-badge-game sb-badge-ungu';
  return idx % 2 === 0
    ? 'sb-badge-game sb-badge-oranye'
    : 'sb-badge-game sb-badge-mint';
}

export default function ArenaBerandaPage() {
  const navigate = useNavigate();
  const [daftarSesi, setDaftarSesi] = useState([]);
  const [daftarKelas, setDaftarKelas] = useState([]);
  const [daftarKuis, setDaftarKuis] = useState([]);
  const [indeksKelas, setIndeksKelas] = useState(0);
  const [sesiQr, setSesiQr] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');
  const profilGuru = ambilSesiGuru();

  useEffect(() => {
    let aktif = true;
    Promise.all([ambilDaftarSesi(), ambilDaftarKelas(), ambilDaftarKuis()])
      .then(([sesi, kelas, kuis]) => {
        if (!aktif) return;
        setDaftarSesi(Array.isArray(sesi) ? sesi : []);
        setDaftarKelas(Array.isArray(kelas) ? kelas : []);
        setDaftarKuis(Array.isArray(kuis) ? kuis : []);
        setError('');
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat daftar sesi Smartboard.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  const kelasAktif = daftarKelas[indeksKelas] ?? daftarKelas[0];
  const sesiKelas = kelasAktif
    ? daftarSesi.filter((s) => Number(s.kelasId) === Number(kelasAktif.id))
    : daftarSesi;
  const sesiSiap = sesiKelas.filter((s) => s.status !== 'selesai');
  const riwayat = sesiKelas.filter((s) => s.status === 'selesai');

  function jumlahSoalKuis(kuisId) {
    const cocok = daftarKuis.find((k) => k.id === kuisId);
    return cocok?.soal?.length ?? cocok?.jumlahSoal ?? 0;
  }

  async function handleBukaLayar(sesi) {
    if (sesi.status !== 'berlangsung') {
      try {
        await ubahStatusSesi(sesi.id, 'berlangsung');
      } catch {
        // tetap buka layar arena meskipun update status gagal
      }
    }
    navigate(
      sesi.template === 'rebut_sawah'
        ? `/arena/sawah/${sesi.kodeRoom}`
        : `/arena/speed/${sesi.kodeRoom}`
    );
  }

  function handleKeluar() {
    keluarGuru();
    navigate('/arena', { replace: true });
  }

  return (
    <div className="sb-halaman">
      <div className="sb-kontainer">
        <header className="sb-topbar">
          <div className="login-brand">
            <div className="login-brand-logo" aria-hidden="true">
              D
            </div>
            <span className="login-brand-nama">DOLAN Arena</span>
          </div>

          <div className="sb-topbar-kanan">
            <span className="sb-info-guru">
              {profilGuru?.nama ?? 'Uli Rizki, M.Kom'} · {profilGuru?.mapel ?? 'Informatika'}
            </span>
            <Link to="/guru" className="btn-sb-kecil btn-link-polos">
              Dashboard Guru
            </Link>
            <button
              type="button"
              className="btn-sb-keluar"
              onClick={handleKeluar}
            >
              Keluar
            </button>
          </div>
        </header>

        <div className="sb-hero">
          <h1 className="sb-judul">Selamat datang, siap main?</h1>
          <p className="sb-sub">
            Sesi yang dibuat di dashboard guru muncul di sini.
          </p>
        </div>

        {error !== '' && (
          <div className="sb-kartu sb-pesan-error" role="alert">
            {error}
          </div>
        )}

        <div className="sb-beranda-grid">
          <section className="sb-kolom-sesi" aria-labelledby="h-sb-siap">
            <h2 id="h-sb-siap" className="sb-label-bagian">
              Sesi siap dimainkan
            </h2>

            {memuat ? (
              <div className="sb-kartu">Memuat sesi Smartboard…</div>
            ) : sesiSiap.length === 0 ? (
              <div className="sb-kartu">
                Belum ada sesi aktif. Buat sesi baru di Dashboard Guru.
              </div>
            ) : (
              sesiSiap.map((s, idx) => {
                const jmlSoal = jumlahSoalKuis(s.kuisId);
                const labelMode =
                  s.mode === 'arena' ? 'mode Arena (tim)' : 'mode Latihan';
                return (
                  <div key={s.id} className="sb-kartu-sesi">
                    <div className={kelasBadge(s.template, idx)}>
                      {s.template === 'rebut_sawah' ? 'TG' : 'SC'}
                    </div>
                    <div className="sb-sesi-info">
                      <div className="sb-sesi-nama">
                        {labelTemplate(s.template)}
                      </div>
                      <div className="sb-sesi-detail">
                        {s.kuisJudul}
                        {jmlSoal > 0 ? ` · ${jmlSoal} soal` : ''} · {labelMode}
                      </div>
                    </div>
                    <div className="sb-sesi-tombol-grup">
                      <button
                        type="button"
                        className="btn-sb-kecil"
                        onClick={() => setSesiQr(s)}
                        title="Tampilkan QR Room untuk siswa"
                      >
                        QR
                      </button>
                      <button
                        type="button"
                        className="btn-sb-oranye"
                        onClick={() => handleBukaLayar(s)}
                      >
                        Buka di layar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          <aside className="sb-kolom-kanan" aria-label="Kelas aktif dan riwayat sesi">
            <div className="sb-kartu sb-kelas-kartu">
              <div className="sb-label-bagian">Kelas aktif</div>
              <div className="sb-kelas-besar">
                {kelasAktif?.nama ?? 'Informatika 2024'}
              </div>
              <div className="sb-kelas-sub">
                {kelasAktif?.siswa?.length ?? 0} siswa terdaftar
              </div>
              <button
                type="button"
                className="btn-sb-outline btn-sb-penuh"
                onClick={() => {
                  if (daftarKelas.length > 1) {
                    setIndeksKelas((prev) => (prev + 1) % daftarKelas.length);
                  } else {
                    navigate('/guru/kelas');
                  }
                }}
              >
                Ganti kelas
              </button>
            </div>

            <div className="sb-kartu sb-kartu-riwayat">
              <div className="sb-label-bagian">Riwayat sesi</div>
              {riwayat.length === 0 ? (
                <p className="sb-riwayat-kosong">Belum ada sesi selesai.</p>
              ) : (
                riwayat.map((r) => (
                  <div key={r.id} className="sb-riwayat-baris">
                    <span className="sb-riwayat-judul">
                      {labelTemplate(r.template)} · {r.kuisJudul}
                    </span>
                    <span className="sb-riwayat-waktu">
                      {formatWaktuRingkas(r.jadwal)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>

      <ModalQrRoom sesi={sesiQr} onTutup={() => setSesiQr(null)} />
    </div>
  );
}
