import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { BottomNavSiswa } from '../../layouts/SiswaLayout.jsx';
import { ambilPeringkatSiswa } from '../../services/api.js';
import { TIM } from '../../theme/tokens.js';

function inisial(nama) {
  return String(nama || 'SW')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function namaPanggilan(nama) {
  const bagian = String(nama || 'Siswa').trim().split(' ');
  return bagian.length > 1 && bagian[0].toLowerCase() === 'muhammad'
    ? bagian[1]
    : bagian[0];
}

export default function SiswaPeringkatPage() {
  const { profilSiswa } = useOutletContext();
  const [tab, setTab] = useState('siswa');
  const [periode, setPeriode] = useState('minggu');
  const [data, setData] = useState({ siswa: [], tim: [] });
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let aktif = true;
    ambilPeringkatSiswa(periode)
      .then((res) => {
        if (aktif && res) {
          setData(res);
          setError('');
        }
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat peringkat kelas.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [periode]);

  const daftarSiswa = data.siswa ?? [];
  const daftarTim = (data.tim ?? []).map((item) => {
    const info = TIM[item.tim] ?? { id: item.tim, nama: `Tim ${item.tim}`, bg: '#A5B4FC', fg: '#1E1B4B' };
    return {
      id: item.tim,
      nama: `Tim ${info.nama}`,
      inisial: info.id,
      poin: Number(item.poin) || 0,
      bg: info.bg,
      fg: info.fg,
    };
  });

  const daftarAktif =
    tab === 'siswa'
      ? daftarSiswa.map((s) => ({
        id: s.id,
        nama: s.id === profilSiswa.id ? `${namaPanggilan(s.nama)} (kamu)` : s.nama,
        inisial: inisial(s.nama),
        poin: Number(s.poin) || 0,
      }))
      : daftarTim;

  const juara1 = daftarAktif[0];
  const juara2 = daftarAktif[1];
  const juara3 = daftarAktif[2];

  const posisiSaya = daftarSiswa.findIndex((s) => s.id === profilSiswa.id);
  const dataSaya = posisiSaya >= 0 ? daftarSiswa[posisiSaya] : null;
  const selisihKeAtas =
    posisiSaya > 0 && dataSaya
      ? Math.max(0, (Number(daftarSiswa[posisiSaya - 1]?.poin) || 0) - (Number(dataSaya.poin) || 0))
      : 0;

  return (
    <>
      <div className="m-body m-body-nav">
        <header className="m-header-bar">
          <h1 className="m-page-judul">Peringkat</h1>
          <span className="m-sapa-sub">
            {profilSiswa.kelasNama || 'Informatika 2024'}
          </span>
        </header>

        <div className="m-seg-tabs" role="tablist">
          <button
            type="button"
            className={tab === 'siswa' ? 'm-seg-tab m-seg-tab-aktif' : 'm-seg-tab'}
            onClick={() => setTab('siswa')}
          >
            Siswa
          </button>
          <button
            type="button"
            className={tab === 'tim' ? 'm-seg-tab m-seg-tab-aktif' : 'm-seg-tab'}
            onClick={() => setTab('tim')}
          >
            Tim
          </button>
        </div>

        <div className="m-filter-row">
          <button
            type="button"
            className={
              periode === 'minggu'
                ? 'm-pill-filter m-pill-filter-aktif'
                : 'm-pill-filter'
            }
            onClick={() => {
              setMemuat(true);
              setPeriode('minggu');
            }}
          >
            Minggu ini
          </button>
          <button
            type="button"
            className={
              periode === 'bulan'
                ? 'm-pill-filter m-pill-filter-aktif'
                : 'm-pill-filter'
            }
            onClick={() => {
              setMemuat(true);
              setPeriode('bulan');
            }}
          >
            Bulan ini
          </button>
          <button
            type="button"
            className={
              periode === 'semua'
                ? 'm-pill-filter m-pill-filter-aktif'
                : 'm-pill-filter'
            }
            onClick={() => {
              setMemuat(true);
              setPeriode('semua');
            }}
          >
            Semua
          </button>
        </div>

        {error !== '' && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        {memuat ? (
          <p className="m-page-sub">Memuat papan peringkat…</p>
        ) : (
          <>
            <section
              className={!juara3 && juara1 && juara2 ? 'm-podium m-podium-dua' : 'm-podium'}
              aria-label="Peringkat teratas"
            >
              <div className="m-podium-col">
                {juara2 && (
                  <>
                    <div className="m-podium-av m-podium-av-2">
                      {juara2.inisial}
                    </div>
                    <div className="m-podium-nama">{juara2.nama}</div>
                    <div className="m-podium-poin">{juara2.poin} poin</div>
                    <div className="m-podium-pilar m-pilar-2">2</div>
                  </>
                )}
              </div>

              <div className="m-podium-col">
                {juara1 && (
                  <>
                    <div className="m-podium-av m-podium-av-1">
                      {juara1.inisial}
                    </div>
                    <div className="m-podium-nama">{juara1.nama}</div>
                    <div className="m-podium-poin">{juara1.poin} poin</div>
                    <div className="m-podium-pilar m-pilar-1">1</div>
                  </>
                )}
              </div>

              {juara3 && (
                <div className="m-podium-col">
                  <div className="m-podium-av m-podium-av-3">
                    {juara3.inisial}
                  </div>
                  <div className="m-podium-nama">{juara3.nama}</div>
                  <div className="m-podium-poin">{juara3.poin} poin</div>
                  <div className="m-podium-pilar m-pilar-3">3</div>
                </div>
              )}
            </section>

            <div className="m-list-latihan">
              {daftarAktif.map((item, idx) => (
                <div key={item.id} className="m-rank-row">
                  <span className="m-rank-no">{idx + 1}</span>
                  <span
                    className="m-rank-av"
                    style={
                      item.bg ? { background: item.bg, color: item.fg } : undefined
                    }
                  >
                    {item.inisial}
                  </span>
                  <span className="m-rank-nama">{item.nama}</span>
                  <span className="m-rank-poin">{item.poin}</span>
                </div>
              ))}
            </div>

            {dataSaya && (
              <div className="m-bar-posisi-kamu" style={{ marginTop: 'auto' }}>
                <span>
                  #{posisiSaya + 1} Kamu ·{' '}
                  {posisiSaya === 0
                    ? 'Peringkat teratas kelas!'
                    : `${selisihKeAtas} poin lagi untuk naik ke #${posisiSaya}`}
                </span>
                <span>{dataSaya.poin}</span>
              </div>
            )}
          </>
        )}
      </div>

      <BottomNavSiswa />
    </>
  );
}
