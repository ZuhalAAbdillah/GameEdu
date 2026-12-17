import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { BottomNavSiswa } from '../../layouts/SiswaLayout.jsx';
import {
  ambilBerandaSiswa,
  ambilDaftarLatihanSiswa,
  ambilPeringkatSiswa,
  gabungSesiSiswa,
} from '../../services/api.js';

function inisialNama(nama) {
  return String(nama || 'SW')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function namaDepan(nama) {
  const bagian = String(nama || 'Siswa').trim().split(' ');
  return bagian.length > 1 && bagian[0].toLowerCase() === 'muhammad'
    ? bagian[1]
    : bagian[0];
}

export default function SiswaBerandaPage() {
  const navigate = useNavigate();
  const { profilSiswa } = useOutletContext();
  const [beranda, setBeranda] = useState(null);
  const [daftarLatihan, setDaftarLatihan] = useState([]);
  const [peringkatSaya, setPeringkatSaya] = useState({ pos: 1, total: 2 });
  const [memuat, setMemuat] = useState(true);
  const [gabungProses, setGabungProses] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let aktif = true;
    const muatData = () => {
      Promise.all([
        ambilBerandaSiswa(),
        ambilDaftarLatihanSiswa(),
        ambilPeringkatSiswa(),
      ])
        .then(([dataBeranda, latihan, rank]) => {
          if (!aktif) return;
          setBeranda(dataBeranda);
          setDaftarLatihan(Array.isArray(latihan) ? latihan : []);
          const listSiswa = rank?.siswa ?? [];
          const idx = listSiswa.findIndex((s) => s.id === profilSiswa.id);
          setPeringkatSaya({
            pos: idx >= 0 ? idx + 1 : 1,
            total: Math.max(listSiswa.length, 1),
          });
          setError('');
        })
        .catch((err) => {
          if (aktif) setError(err.message || 'Gagal memuat beranda siswa.');
        })
        .finally(() => {
          if (aktif) setMemuat(false);
        });
    };

    muatData();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') muatData();
    }, 4000);
    const onFokus = () => muatData();
    window.addEventListener('focus', onFokus);

    return () => {
      aktif = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFokus);
    };
  }, [profilSiswa.id]);

  const sesiAktif = beranda?.sesiAktif ?? null;
  const stat = beranda?.statistik ?? { totalPoin: 0, akurasi: 0, totalLatihan: 0 };

  async function handleGabungCepat() {
    if (!sesiAktif) {
      navigate('/siswa/gabung');
      return;
    }
    setGabungProses(true);
    setError('');
    try {
      const hasil = await gabungSesiSiswa(sesiAktif.kode_room);
      const tujuan =
        hasil.sesi.template === 'rebut_sawah'
          ? `/siswa/sawah/${hasil.sesi.kode_room}`
          : `/siswa/main/${hasil.sesi.kode_room}`;
      navigate(tujuan);
    } catch (err) {
      setError(err.message || 'Gagal bergabung ke sesi.');
    } finally {
      setGabungProses(false);
    }
  }

  return (
    <>
      <div className="m-body m-body-nav">
        <header className="m-header-bar">
          <div className="m-sapa-kiri">
            <div className="m-avatar-teal">{inisialNama(profilSiswa.nama)}</div>
            <div>
              <div className="m-sapa-sub">
                {profilSiswa.kelasNama || 'Informatika 2024'} · UNUHA
              </div>
              <div className="m-sapa-nama">Hai, {namaDepan(profilSiswa.nama)}</div>
            </div>
          </div>

          <Link
            to="/siswa/profil"
            className="m-btn-bulat-putih"
            aria-label="Profil dan notifikasi"
          >
            <svg
              aria-hidden="true"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </Link>
        </header>

        {error !== '' && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <section className="m-hero-sesi" aria-label="Sesi berlangsung">
          <div className="m-hero-live-tag">
            <span className="m-live-dot" />
            <span>
              {sesiAktif
                ? sesiAktif.status === 'berlangsung'
                  ? 'Sedang berlangsung di kelasmu'
                  : 'Terjadwal di kelasmu'
                : 'Belum ada sesi aktif'}
            </span>
          </div>
          <h1 className="m-hero-judul">
            {sesiAktif
              ? `${sesiAktif.template === 'rebut_sawah' ? 'Rebut Sawah' : 'Speed Clash'} · ${sesiAktif.kuis_judul}`
              : 'Siap ikut arena kelas?'}
          </h1>
          <div className="m-hero-meta">
            {sesiAktif
              ? `${sesiAktif.nama_guru || 'Dosen Pengampu'} · Kode room ${sesiAktif.kode_room}`
              : 'Minta kode room 6 digit dari dosen di layar smartboard.'}
          </div>
          <button
            type="button"
            className="m-hero-cta"
            disabled={gabungProses}
            onClick={handleGabungCepat}
          >
            <span>
              {gabungProses
                ? 'Menghubungkan…'
                : sesiAktif
                  ? 'Gabung sekarang'
                  : 'Masukkan kode room'}
            </span>
            <span className="m-hero-cta-panah" aria-hidden="true">
              →
            </span>
          </button>
        </section>

        <Link to="/siswa/gabung" className="m-kartu-kode">
          <div className="m-ikon-kotak-biru" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <path d="M14 14h3v3h-3zM19 19h2v2h-2zM14 19h3" />
            </svg>
          </div>
          <div className="m-kode-teks">
            <div className="m-kode-judul">Punya kode room?</div>
            <div className="m-kode-sub">
              Ketik kode atau pindai QR di smartboard
            </div>
          </div>
          <span style={{ color: 'var(--aksen)', fontWeight: 700 }}>→</span>
        </Link>

        <section className="m-grid-kpi" aria-label="Ringkasan capaian siswa">
          <div className="m-kpi-card">
            <span className="m-kpi-label">Total poin</span>
            <span className="m-kpi-angka">{stat.totalPoin}</span>
            <div className="m-kpi-bar">
              <div
                className="m-kpi-bar-oranye"
                style={{
                  width: `${stat.totalPoin === 0 ? 0 : Math.min(100, Math.max(10, Math.round(stat.totalPoin / 10)))}%`,
                }}
              />
            </div>
            <span className="m-kpi-foot m-foot-oranye">
              {stat.totalPoin > 0 ? 'Aktif' : 'Belum bertanding'}
            </span>
          </div>

          <div className="m-kpi-card">
            <span className="m-kpi-label">Peringkat kelas</span>
            <span className="m-kpi-angka">#{peringkatSaya.pos}</span>
            <div className="m-kpi-bar">
              <div
                className="m-kpi-bar-mint"
                style={{
                  width: `${Math.max(15, Math.round(((peringkatSaya.total - peringkatSaya.pos + 1) / Math.max(peringkatSaya.total, 1)) * 100))}%`,
                }}
              />
            </div>
            <span className="m-kpi-foot m-foot-mint">
              dari {peringkatSaya.total}
            </span>
          </div>

          <div className="m-kpi-card">
            <span className="m-kpi-label">Akurasi</span>
            <span className="m-kpi-angka">{stat.akurasi}%</span>
            <div className="m-kpi-bar">
              <div
                className="m-kpi-bar-biru"
                style={{ width: `${Math.min(100, Math.max(0, stat.akurasi))}%` }}
              />
            </div>
            <span className="m-kpi-foot m-foot-biru">
              {stat.totalLatihan} latihan
            </span>
          </div>
        </section>

        <section aria-labelledby="h-m-latihan">
          <div className="m-sec-head">
            <h2 id="h-m-latihan" className="m-sec-judul">
              Latihan mandiri
            </h2>
            <Link to="/siswa/latihan" className="m-sec-link">
              Semua
            </Link>
          </div>

          <div className="m-list-latihan" style={{ marginTop: 10 }}>
            {memuat ? (
              <div className="m-item-latihan">Memuat kuis latihan…</div>
            ) : daftarLatihan.length === 0 ? (
              <div className="m-item-latihan">Belum ada kuis latihan siap.</div>
            ) : (
              daftarLatihan.slice(0, 3).map((k, idx) => {
                const kelasBab =
                  idx % 3 === 0
                    ? 'm-bab-badge m-bab-oranye'
                    : idx % 3 === 1
                      ? 'm-bab-badge m-bab-mint'
                      : 'm-bab-badge m-bab-biru';
                return (
                  <div key={k.id} className="m-item-latihan">
                    <div className={kelasBab}>Bab {idx + 1}</div>
                    <div className="m-item-info">
                      <div className="m-item-judul">{k.judul}</div>
                      <div className="m-item-meta">
                        {k.mapel} · {k.jumlah_soal} soal
                      </div>
                    </div>
                    <button
                      type="button"
                      className="m-btn-teal-kecil"
                      onClick={() => navigate(`/siswa/latihan/${k.id}`)}
                    >
                      Main
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      <BottomNavSiswa />
    </>
  );
}
