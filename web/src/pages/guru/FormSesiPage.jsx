import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ambilDaftarKuis,
  ambilDaftarKelas,
  buatSesi,
} from '../../services/api.js';

const TEMPLATE_PILIHAN = [
  {
    id: 'speed_clash',
    nama: 'Speed Clash',
    tag: 'MVP',
    deskripsi: 'Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.',
    bloom: 'C1–C2 · individu',
    aktif: true,
  },
  {
    id: 'rebut_sawah',
    nama: 'Territory Grid',
    tag: 'Bonus',
    deskripsi: 'Tim merebut petak papan 5×5 di smartboard. Petak sulit bernilai lebih tinggi.',
    bloom: 'C2–C5 · tim',
    aktif: true,
  },
  {
    id: 'coin_wager',
    nama: 'Coin Wager',
    tag: 'Semester depan',
    deskripsi: 'Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.',
    bloom: 'C4–C5 · metakognisi',
    aktif: false,
  },
];

export default function FormSesiPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [daftarKuis, setDaftarKuis] = useState([]);
  const [daftarKelas, setDaftarKelas] = useState([]);
  const [kelasId, setKelasId] = useState('1');
  const [kuisId, setKuisId] = useState(searchParams.get('kuisId') || '1');
  const [jumlahSoal, setJumlahSoal] = useState(10);
  const [template, setTemplate] = useState(
    searchParams.get('template') === 'rebut_sawah' ? 'rebut_sawah' : 'speed_clash'
  );
  const [mode, setMode] = useState('latihan');
  const [error, setError] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    let aktif = true;
    Promise.all([ambilDaftarKuis(), ambilDaftarKelas()])
      .then(([kuis, kelas]) => {
        if (!aktif) return;
        const listKuis = Array.isArray(kuis) ? kuis : [];
        const listKelas = Array.isArray(kelas) ? kelas : [];
        setDaftarKuis(listKuis);
        setDaftarKelas(listKelas);
        const kuisParam = searchParams.get('kuisId');
        const kuisAwal =
          listKuis.find((k) => String(k.id) === String(kuisParam)) ?? listKuis[0];
        if (kuisAwal) {
          setKuisId(String(kuisAwal.id));
          if ((kuisAwal.soal?.length ?? 0) > 0) {
            setJumlahSoal(kuisAwal.soal.length);
          }
        }
        if (listKelas[0]) setKelasId(String(listKelas[0].id));
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat data kuis dan kelas.');
      });
    return () => {
      aktif = false;
    };
  }, [searchParams]);

  const kuisObj = daftarKuis.find((k) => k.id === Number(kuisId));
  const namaTemplate =
    template === 'rebut_sawah' ? 'Rebut Sawah' : 'Speed Clash';

  async function simpanSesiBaru(langsungMulai) {
    if (!kuisId || !kelasId) {
      setError('Pilih kelas dan kuis terlebih dahulu.');
      return;
    }

    setError('');
    setMenyimpan(true);
    try {
      const sesiBaru = await buatSesi({
        nama: `${namaTemplate} · ${kuisObj?.judul ?? 'Informatika'}`,
        kuisId: Number(kuisId),
        kelasId: Number(kelasId),
        template,
        mode,
        status: langsungMulai ? 'berlangsung' : 'terjadwal',
      });
      if (langsungMulai) {
        navigate(
          sesiBaru.template === 'rebut_sawah'
            ? `/arena/sawah/${sesiBaru.kodeRoom}`
            : `/arena/speed/${sesiBaru.kodeRoom}`
        );
      } else {
        navigate('/guru/sesi');
      }
    } catch (err) {
      setError(err.message || 'Gagal membuat sesi game.');
    } finally {
      setMenyimpan(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    simpanSesiBaru(true);
  }

  return (
    <div className="halaman-form-mandiri">
      <div className="form-mandiri-wadah">
        <div>
          <Link
            to="/guru/sesi"
            className="btn-link-tambah btn-link-polos"
            style={{ paddingLeft: 0 }}
          >
            ← Kembali ke sesi game
          </Link>
          <h1 className="sub-judul" style={{ marginTop: 6 }}>
            Buat sesi game
          </h1>
        </div>

        <form className="halaman-sub" onSubmit={handleSubmit}>
          {error !== '' && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <section className="kartu-konten">
            <h2 className="judul-bagian">1 · Pilih materi</h2>
            <div className="grid-tiga-form">
              <div className="grup-input">
                <label className="label-form" htmlFor="sesi-kelas">
                  Kelas
                </label>
                <select
                  id="sesi-kelas"
                  className="select-filter"
                  value={kelasId}
                  onChange={(e) => setKelasId(e.target.value)}
                >
                  {daftarKelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="sesi-kuis">
                  Kuis / Bab
                </label>
                <select
                  id="sesi-kuis"
                  className="select-filter"
                  value={kuisId}
                  onChange={(e) => setKuisId(e.target.value)}
                >
                  {daftarKuis.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.judul}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="sesi-jumlah">
                  Jumlah soal
                </label>
                <input
                  id="sesi-jumlah"
                  type="number"
                  min={1}
                  max={50}
                  className="input-cari"
                  value={jumlahSoal}
                  onChange={(e) => setJumlahSoal(Number(e.target.value) || 1)}
                />
              </div>
            </div>
          </section>

          <section className="kartu-konten">
            <h2 className="judul-bagian">2 · Pilih template game</h2>
            <div className="grid-tiga-form">
              {TEMPLATE_PILIHAN.map((tpl) => {
                const dipilih = template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    disabled={!tpl.aktif}
                    className={
                      dipilih
                        ? 'kartu-pilih-game kartu-pilih-game-aktif'
                        : 'kartu-pilih-game'
                    }
                    style={!tpl.aktif ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                    onClick={() => tpl.aktif && setTemplate(tpl.id)}
                  >
                    <div className="pilih-game-atas">
                      <span className="pilih-game-nama">{tpl.nama}</span>
                      <span className="pilih-game-tag">{tpl.tag}</span>
                    </div>
                    <div className="pilih-game-desc">{tpl.deskripsi}</div>
                    <div className="pilih-game-bloom">{tpl.bloom}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="kartu-konten">
            <h2 className="judul-bagian">3 · Mode permainan</h2>
            <div className="baris-mode">
              <button
                type="button"
                className={mode === 'latihan' ? 'btn-mode btn-mode-aktif' : 'btn-mode'}
                onClick={() => setMode('latihan')}
              >
                Latihan · semua siswa main sampai akhir
              </button>
              <button
                type="button"
                className={mode === 'arena' ? 'btn-mode btn-mode-aktif' : 'btn-mode'}
                onClick={() => setMode('arena')}
              >
                Arena · eliminasi + revival
              </button>
            </div>
          </section>

          <div className="bar-ringkasan-sesi">
            <div className="ringkasan-sesi-teks">
              Siap: <strong>{namaTemplate}</strong> · mode{' '}
              <strong>{mode === 'latihan' ? 'Latihan' : 'Arena'}</strong> ·{' '}
              {jumlahSoal} soal {kuisObj?.bab ?? ''}
            </div>
            <div className="sesi-aksi">
              <button
                type="button"
                className="btn-batal-gelap"
                disabled={menyimpan}
                onClick={() => simpanSesiBaru(false)}
              >
                Simpan terjadwal
              </button>
              <button type="submit" className="btn-smartboard" disabled={menyimpan}>
                {menyimpan ? 'Menyiapkan…' : 'Tampilkan di smartboard'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
