import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ambilLaporanKelas, ambilDaftarKuis } from '../../services/api.js';

const LABEL_PERIODE = {
  semester: 'Semester berjalan',
  bulan: '30 hari terakhir',
  minggu: '7 hari terakhir',
};

export default function LaporanPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [kelasId, setKelasId] = useState(searchParams.get('kelasId') || '0');
  const [kuisFilter, setKuisFilter] = useState('semua');
  const [periode, setPeriode] = useState('semester');
  const [laporan, setLaporan] = useState(null);
  const [daftarKuis, setDaftarKuis] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  const muatLaporan = useCallback(async (idKls, idKuis, per) => {
    setMemuat(true);
    setError('');
    try {
      const [lap, kuis] = await Promise.all([
        ambilLaporanKelas(Number(idKls), { kuisId: idKuis, periode: per }),
        ambilDaftarKuis(),
      ]);
      setLaporan(lap);
      setDaftarKuis(Array.isArray(kuis) ? kuis : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat laporan kelas.');
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    Promise.all([
      ambilLaporanKelas(Number(kelasId), { kuisId: kuisFilter, periode }),
      ambilDaftarKuis(),
    ])
      .then(([lap, kuis]) => {
        if (!aktif) return;
        setLaporan(lap);
        setDaftarKuis(Array.isArray(kuis) ? kuis : []);
        setError('');
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat laporan kelas.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [kelasId, kuisFilter, periode]);

  function handleGantiKelas(nilai) {
    setKelasId(nilai);
    if (nilai === '0') setSearchParams({}, { replace: true });
    else setSearchParams({ kelasId: nilai }, { replace: true });
  }

  if (memuat && !laporan) {
    return <p className="teks-kosong">Memuat laporan kelas…</p>;
  }

  if (!laporan) {
    return (
      <div className="halaman-sub">
        <div className="pesan-error" role="alert">
          <span>{error || 'Laporan tidak dapat dimuat.'} </span>
          <button
            type="button"
            className="btn-link-tambah"
            onClick={() => muatLaporan(kelasId, kuisFilter, periode)}
          >
            Muat ulang
          </button>
        </div>
      </div>
    );
  }

  const namaKelasAktif =
    Number(kelasId) === 0
      ? 'Semua kelas'
      : laporan.daftarKelas.find((k) => k.id === Number(kelasId))?.nama ?? 'Informatika';

  const adaC6 = laporan.distribusiBloom.some(
    (b) => b.kode === 'C6' && (b.jumlahSoal > 0 || b.jumlahJawaban > 0)
  );
  const limaBloom = adaC6
    ? laporan.distribusiBloom
    : laporan.distribusiBloom.slice(0, 5);
  const hotsList = laporan.distribusiBloom.filter(
    (b) => (b.kode === 'C4' || b.kode === 'C5' || b.kode === 'C6') && b.jumlahJawaban > 0
  );
  const akurasiHots =
    hotsList.length === 0
      ? 0
      : Math.round(
          hotsList.reduce((acc, b) => acc + b.persenBenar, 0) / hotsList.length
        );

  const persenPartisipasi =
    laporan.persenPartisipasi ?? (laporan.totalSiswa > 0 ? 100 : 0);
  const siswaAktif = laporan.siswaAktif ?? laporan.totalSiswa;
  const siswaPerhatian = [...laporan.peringkat].sort((a, b) => a.akurasi - b.akurasi);

  const judulGrafik =
    akurasiHots < 60 && hotsList.length > 0
      ? 'Akurasi turun tajam mulai level C4'
      : 'Capaian akurasi per level Bloom';

  function handleEksporExcel() {
    const baris = [
      '=== RINGKASAN LAPORAN DOLAN ===',
      `Kelas,${namaKelasAktif}`,
      `Periode,${LABEL_PERIODE[periode]}`,
      `Sesi dimainkan,${laporan.totalSesi} (${laporan.sesiSelesai} selesai)`,
      `Rata-rata akurasi,${laporan.rataAkurasi}%`,
      `Partisipasi,${persenPartisipasi}% (${siswaAktif}/${laporan.totalSiswa})`,
      `Akurasi HOTS (C4-C6),${akurasiHots}%`,
      '',
      '=== AKURASI PER LEVEL BLOOM ===',
      'Level,Jumlah Jawaban,Persen Benar (%)',
      ...laporan.distribusiBloom.map((b) => `${b.kode},${b.jumlahJawaban},${b.persenBenar}`),
      '',
      '=== CAPAIAN SISWA ===',
      'Nama,NIM/NIS,Poin,Akurasi (%)',
      ...laporan.peringkat.map((s) => `"${s.nama}",${s.nis},${s.poin},${s.akurasi}`),
      '',
      '=== SOAL PALING SULIT & MISKONSEPSI ===',
      'Soal,Bloom,Benar (%),Yakin Tapi Salah',
      ...laporan.miskonsepsi.map(
        (m) =>
          `"${m.soal.teks.replace(/"/g, '""')}",${m.soal.bloom},${m.persenBenar ?? 0},${m.jumlahYakinSalah}`
      ),
    ];

    const blob = new Blob([`\uFEFF${baris.join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan_dolan_${namaKelasAktif.toLowerCase().replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Laporan</h1>
          <p className="sub-ket">
            Capaian kelas per level Bloom, dari semua sesi dan latihan yang sudah selesai.
          </p>
        </div>
        <div className="sesi-aksi sembunyi-cetak">
          <button
            type="button"
            className="btn-sekunder-besar"
            onClick={handleEksporExcel}
          >
            Ekspor Excel
          </button>
          <button
            type="button"
            className="btn-utama-besar"
            onClick={() => window.print()}
          >
            Ekspor PDF
          </button>
        </div>
      </div>

      {error !== '' && (
        <div className="pesan-error" role="alert">
          <span>{error} </span>
          <button
            type="button"
            className="btn-link-tambah"
            onClick={() => muatLaporan(kelasId, kuisFilter, periode)}
          >
            Muat ulang
          </button>
        </div>
      )}

      <section className="kartu-konten kartu-filter-laporan sembunyi-cetak">
        <div className="baris-filter-laporan">
          <div className="grup-input">
            <label className="label-form" htmlFor="lap-kelas">
              Kelas
            </label>
            <select
              id="lap-kelas"
              className="select-filter-putih"
              value={kelasId}
              onChange={(e) => handleGantiKelas(e.target.value)}
            >
              <option value="0">Semua kelas</option>
              {laporan.daftarKelas.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="grup-input">
            <label className="label-form" htmlFor="lap-kuis">
              Kuis
            </label>
            <select
              id="lap-kuis"
              className="select-filter-putih"
              value={kuisFilter}
              onChange={(e) => setKuisFilter(e.target.value)}
            >
              <option value="semua">Semua kuis</option>
              {daftarKuis.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.judul}
                </option>
              ))}
            </select>
          </div>

          <div className="grup-input">
            <label className="label-form" htmlFor="lap-periode">
              Periode
            </label>
            <select
              id="lap-periode"
              className="select-filter-putih"
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
            >
              <option value="semester">Semester berjalan</option>
              <option value="bulan">30 hari terakhir</option>
              <option value="minggu">7 hari terakhir</option>
            </select>
          </div>
        </div>
      </section>

      <div className="grid-empat">
        <div className="kartu-ringkas">
          <div className="ringkas-label">Sesi dimainkan</div>
          <div className="ringkas-angka">{laporan.totalSesi}</div>
          <div className="stat-sub">{laporan.sesiSelesai} sesi selesai</div>
        </div>
        <div className="kartu-ringkas">
          <div className="ringkas-label">Rata-rata skor</div>
          <div className="ringkas-angka">{laporan.rataAkurasi}</div>
          <div
            className={
              laporan.rataAkurasi >= 70
                ? 'stat-nilai stat-nilai-mint'
                : 'stat-nilai stat-nilai-oranye'
            }
          >
            {laporan.rataAkurasi >= 70 ? 'Mencapai target 70' : 'Perlu penguatan'}
          </div>
        </div>
        <div className="kartu-ringkas">
          <div className="ringkas-label">Partisipasi</div>
          <div className="ringkas-angka">{persenPartisipasi}%</div>
          <div className="stat-sub">
            {siswaAktif} dari {laporan.totalSiswa} siswa aktif
          </div>
        </div>
        <div className="kartu-ringkas">
          <div className="ringkas-label">Akurasi soal HOTS</div>
          <div className="ringkas-angka">{akurasiHots}%</div>
          <div
            className={
              akurasiHots < 60
                ? 'stat-nilai stat-nilai-oranye'
                : 'stat-nilai stat-nilai-mint'
            }
          >
            {akurasiHots < 60 ? 'Di bawah target 60%' : 'Sesuai target 60%'}
          </div>
        </div>
      </div>

      <div className="grid-laporan-tengah">
        <section className="kartu-konten">
          <div>
            <h2 className="judul-bagian">{judulGrafik}</h2>
            <p className="sub-ket">
              Persentase jawaban benar per level Bloom · {namaKelasAktif}, {LABEL_PERIODE[periode]}
            </p>
          </div>

          <div
            className="grafik-batang-vertikal"
            role="img"
            aria-label="Grafik batang akurasi Bloom C1 sampai C5"
          >
            {limaBloom.map((d) => {
              const adalahHots = d.kode === 'C4' || d.kode === 'C5';
              const tinggi = d.jumlahJawaban === 0 ? 4 : Math.max(8, d.persenBenar);
              return (
                <div key={d.kode} className="kolom-batang">
                  <span className="batang-nilai-atas">
                    {d.jumlahJawaban === 0 ? '–' : `${d.persenBenar}%`}
                  </span>
                  <div className="batang-track-polos">
                    <div
                      className={
                        d.jumlahJawaban === 0
                          ? 'batang-isi-kosong'
                          : adalahHots
                            ? 'batang-isi-oranye'
                            : 'batang-isi-biru'
                      }
                      style={{ height: `${tinggi}%` }}
                    />
                  </div>
                  <span className="batang-label-bawah">{d.kode}</span>
                </div>
              );
            })}
          </div>

          <div className="callout-saran">
            <strong>Saran:</strong> tambah 2–3 soal C4–C5 per sesi, dan pakai{' '}
            <strong>Rebut Sawah</strong> supaya soal analisis dikerjakan berdiskusi tim.
          </div>
        </section>

        <section className="kartu-konten">
          <h2 className="judul-bagian">Siswa perlu perhatian</h2>
          {siswaPerhatian.length === 0 ? (
            <p className="teks-kosong">Belum ada data siswa untuk filter ini.</p>
          ) : (
            <div className="daftar-soal-list">
              {siswaPerhatian.map((s) => (
                <div key={s.id} className="baris-soal">
                  <div className="avatar-perhatian">
                    {s.nama
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>
                  <div className="soal-info">
                    <div className="soal-teks">{s.nama}</div>
                    <div className="soal-meta">
                      NIM {s.nis} · {s.poin} poin ·{' '}
                      {s.akurasi < 75
                        ? 'Perlu pendampingan soal C4–C5'
                        : 'Pantau konsistensi soal HOTS'}
                    </div>
                  </div>
                  <div
                    className={
                      s.akurasi >= 70 ? 'stat-nilai stat-nilai-mint' : 'skor-merah'
                    }
                    style={{ fontWeight: 700, fontSize: 16 }}
                  >
                    {s.akurasi > 0 ? `${s.akurasi}` : '—'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="kartu-konten">
        <h2 className="judul-bagian">Soal paling sulit &amp; indikasi miskonsepsi</h2>
        {laporan.miskonsepsi.length === 0 ? (
          <p className="teks-kosong">
            Belum ada soal yang terdeteksi sulit atau memiliki pola yakin-tetapi-salah pada filter ini.
          </p>
        ) : (
          <div className="tabel-bungkus">
            <table className="tabel-desain">
              <thead>
                <tr>
                  <th>Soal</th>
                  <th>Bloom</th>
                  <th>Benar</th>
                  <th>Yakin salah</th>
                  <th>Catatan pembahasan</th>
                  <th className="sembunyi-cetak" aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {laporan.miskonsepsi.map((item) => (
                  <tr key={item.soal.id}>
                    <td className="sesi-nama-tebal kolom-soal-laporan">{item.soal.teks}</td>
                    <td>
                      <strong>{item.soal.bloom}</strong>
                    </td>
                    <td>
                      <span className="skor-merah">
                        {item.persenBenar !== undefined ? `${item.persenBenar}%` : '–'}
                      </span>
                    </td>
                    <td>
                      <span className="skor-merah">{item.jumlahYakinSalah}×</span>
                    </td>
                    <td className="kolom-pembahasan">{item.soal.pembahasan || '-'}</td>
                    <td className="sembunyi-cetak" style={{ whiteSpace: 'nowrap' }}>
                      <Link
                        to={`/guru/soal/${item.soal.id}/edit`}
                        className="tautan-aksi-edit btn-link-polos"
                      >
                        Tinjau soal
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
