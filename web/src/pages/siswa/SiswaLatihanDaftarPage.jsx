import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomNavSiswa } from '../../layouts/SiswaLayout.jsx';
import {
  ambilBerandaSiswa,
  ambilDaftarLatihanSiswa,
} from '../../services/api.js';

function labelTopikKuis(kuis) {
  const bab = String(kuis?.bab || '').trim();
  if (bab.includes('·')) return bab.split('·').slice(1).join('·').trim();
  return bab || kuis?.mapel || 'Informatika';
}

export default function SiswaLatihanDaftarPage() {
  const navigate = useNavigate();
  const [daftarKuis, setDaftarKuis] = useState([]);
  const [riwayat, setRiwayat] = useState([]);
  const [filterAktif, setFilterAktif] = useState('Semua');
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let aktif = true;
    Promise.all([ambilDaftarLatihanSiswa(), ambilBerandaSiswa()])
      .then(([kuis, beranda]) => {
        if (!aktif) return;
        setDaftarKuis(Array.isArray(kuis) ? kuis : []);
        setRiwayat(beranda?.latihanTerakhir ?? []);
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat daftar latihan.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  const daftarFilter = [
    'Semua',
    ...Array.from(new Set(daftarKuis.map((k) => labelTopikKuis(k)))),
  ];

  const kuisTersaring = daftarKuis.filter((k) => {
    if (filterAktif === 'Semua') return true;
    return labelTopikKuis(k) === filterAktif;
  });

  const latihanTerakhir = riwayat[0] ?? null;
  const kuisLanjut =
    daftarKuis.find((k) => k.id === latihanTerakhir?.kuis_id) ?? daftarKuis[0] ?? null;

  return (
    <>
      <div className="m-body m-body-nav">
        <div>
          <h1 className="m-page-judul">Latihan</h1>
          <p className="m-page-sub">
            Belajar mandiri tanpa batas waktu. Nilainya untuk latihan pemahaman konsep.
          </p>
        </div>

        <div className="m-filter-row" role="tablist" aria-label="Filter topik latihan">
          {daftarFilter.map((topik) => (
            <button
              key={topik}
              type="button"
              className={
                filterAktif === topik
                  ? 'm-pill-filter m-pill-filter-aktif'
                  : 'm-pill-filter'
              }
              onClick={() => setFilterAktif(topik)}
            >
              {topik}
            </button>
          ))}
        </div>

        {error !== '' && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        {kuisLanjut && (
          <section className="m-banner-lanjut" aria-label="Lanjutkan latihan terakhir">
            <div style={{ fontSize: 11.5, opacity: 0.88 }}>
              {latihanTerakhir ? 'Latihan terakhir kamu' : 'Siap mulai latihan'}
            </div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{kuisLanjut.judul}</div>
            <div className="m-lanjut-bar-row">
              <div className="m-lanjut-track">
                <div
                  className="m-lanjut-fill"
                  style={{
                    width: `${latihanTerakhir ? Number(latihanTerakhir.skor) || 0 : 0}%`,
                  }}
                />
              </div>
              <span>
                {latihanTerakhir
                  ? `Skor ${latihanTerakhir.skor}% · ${kuisLanjut.jumlah_soal} soal`
                  : `${kuisLanjut.jumlah_soal} soal`}
              </span>
            </div>
            <button
              type="button"
              className="m-btn-putih-penuh"
              onClick={() => navigate(`/siswa/latihan/${kuisLanjut.id}`)}
            >
              {latihanTerakhir ? 'Latihan lagi' : 'Mulai latihan'}
            </button>
          </section>
        )}

        <div className="m-sec-head">
          <h2 className="m-sec-judul">Semua latihan</h2>
        </div>

        <div className="m-list-latihan">
          {memuat ? (
            <div className="m-item-latihan">Memuat daftar latihan…</div>
          ) : kuisTersaring.length === 0 ? (
            <div className="m-item-latihan">
              Belum ada kuis latihan yang cocok dengan filter ini.
            </div>
          ) : (
            kuisTersaring.map((k, idx) => {
              const pernah = riwayat.find((r) => r.kuis_id === k.id);
              const kelasBadge =
                idx % 3 === 0
                  ? 'm-bab-badge m-bab-oranye'
                  : idx % 3 === 1
                    ? 'm-bab-badge m-bab-biru'
                    : 'm-bab-badge m-bab-mint';
              return (
                <button
                  key={k.id}
                  type="button"
                  className="m-item-latihan"
                  style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                  onClick={() => navigate(`/siswa/latihan/${k.id}`)}
                >
                  <div className={kelasBadge}>
                    B{String(k.bab || '').match(/\d+/)?.[0] ?? idx + 1}
                  </div>
                  <div className="m-item-info">
                    <div className="m-item-judul">{k.judul}</div>
                    <div className="m-item-meta">
                      {k.mapel} · {k.jumlah_soal} soal
                      {pernah ? ` · skor terakhir ${pernah.skor}` : ' · C1–C5'}
                    </div>
                  </div>
                  <span
                    className={
                      pernah
                        ? 'm-status-chip m-chip-selesai'
                        : idx === 0
                          ? 'm-status-chip m-chip-sedang'
                          : 'm-status-chip m-chip-baru'
                    }
                  >
                    {pernah ? 'Selesai' : idx === 0 ? 'Siap' : 'Baru'}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <BottomNavSiswa />
    </>
  );
}
