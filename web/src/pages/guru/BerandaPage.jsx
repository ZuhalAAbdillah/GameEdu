import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import StatCard from '../../components/guru/StatCard.jsx';
import BloomBadge from '../../components/guru/BloomBadge.jsx';
import { useKuis } from '../../hooks/useKuis.js';
import { ambilDaftarSesi, ambilDaftarSmartboard, simpanSoal } from '../../services/api.js';
import { TEMPLATE_GAME } from '../../theme/tokens.js';

const KUNCI_AJAKAN = 'dolan_ajakan_diterima_v1';
const KUNCI_IMPOR = 'dolan_impor_terakhir_v1';

const DAFTAR_TIPS = [
  {
    judul: 'Campur level Bloom',
    isi: 'Sisipkan 1 soal C4 tiap 3 soal C1–C2 supaya siswa tidak hanya adu cepat, tapi ikut menalar.',
  },
  {
    judul: 'Cek indikasi miskonsepsi',
    isi: 'Perhatikan soal yang dijawab yakin tapi salah di menu Laporan untuk dibahas ulang di kelas.',
  },
  {
    judul: 'Gunakan Rebut Sawah',
    isi: 'Mode tim 5×5 mendorong diskusi anggota kelompok sebelum kapten mengirim jawaban akhir.',
  },
  {
    judul: 'Review draf sebelum sesi',
    isi: 'Pastikan status kuis sudah Siap dan durasi tiap soal sesuai tingkat kesulitan sebelum mulai.',
  },
];

const PAKET_AJAKAN = [
  {
    id: 'paket-dom',
    inisial: 'GW',
    warna: 'avatar-pink',
    nama: 'Guru Pemrograman Web',
    sub: 'Membagikan 2 soal DOM & Fetch API',
    soal: [
      {
        tipe: 'pilihan_ganda',
        teks: 'Method bawaan browser untuk mengirim permintaan HTTP asinkron ke REST API adalah?',
        bloom: 'C2',
        kesulitan: 'mudah',
        durasiDetik: 25,
        pembahasan: 'fetch() merupakan API standar browser untuk melakukan request HTTP berbasis Promise.',
        opsi: [
          { huruf: 'A', teks: 'querySelector()', isKunci: false },
          { huruf: 'B', teks: 'fetch()', isKunci: true },
          { huruf: 'C', teks: 'addEventListener()', isKunci: false },
          { huruf: 'D', teks: 'setInterval()', isKunci: false },
        ],
      },
      {
        tipe: 'pilihan_ganda',
        teks: 'Mengapa event delegation dipasang pada elemen induk daripada ke setiap tombol anak?',
        bloom: 'C4',
        kesulitan: 'sulit',
        durasiDetik: 40,
        pembahasan: 'Event delegation menghemat memori dan tetap bekerja untuk elemen anak yang ditambahkan dinamis.',
        opsi: [
          { huruf: 'A', teks: 'Menghemat memori dan mendukung elemen dinamis', isKunci: true },
          { huruf: 'B', teks: 'Agar CSS tidak perlu memakai class', isKunci: false },
          { huruf: 'C', teks: 'Karena elemen tombol tidak menerima klik', isKunci: false },
          { huruf: 'D', teks: 'Supaya browser tidak memuat ulang gambar', isKunci: false },
        ],
      },
    ],
  },
  {
    id: 'paket-sql',
    inisial: 'GD',
    warna: 'avatar-mint',
    nama: 'Guru Basis Data',
    sub: 'Mengajak menyusun 2 soal relasi SQL',
    soal: [
      {
        tipe: 'pilihan_ganda',
        teks: 'Klausa SQL yang digunakan untuk menggabungkan baris dari dua tabel berdasarkan foreign key adalah?',
        bloom: 'C2',
        kesulitan: 'mudah',
        durasiDetik: 25,
        pembahasan: 'JOIN menghubungkan baris antar tabel berdasarkan kolom relasi (primary key dan foreign key).',
        opsi: [
          { huruf: 'A', teks: 'GROUP BY', isKunci: false },
          { huruf: 'B', teks: 'ORDER BY', isKunci: false },
          { huruf: 'C', teks: 'JOIN', isKunci: true },
          { huruf: 'D', teks: 'DISTINCT', isKunci: false },
        ],
      },
      {
        tipe: 'benar_salah',
        teks: 'Foreign key dengan ON DELETE CASCADE otomatis menghapus data anak ketika data induk dihapus.',
        bloom: 'C3',
        kesulitan: 'sedang',
        durasiDetik: 25,
        pembahasan: 'Benar, ON DELETE CASCADE menjaga integritas referensial dengan menghapus baris turunan terkait.',
        opsi: [
          { huruf: 'A', teks: 'Benar', isKunci: true },
          { huruf: 'B', teks: 'Salah', isKunci: false },
        ],
      },
    ],
  },
];

const CONTOH_CSV = [
  'teks,bloom,tipe,durasi,opsiA,opsiB,opsiC,opsiD,kunci',
  '"Hook React untuk menyimpan state lokal di dalam function component adalah?",C1,pilihan_ganda,20,"useEffect","useState","useMemo","useRef",B',
  '"Kode status HTTP 201 pada REST API menandakan resource baru berhasil dibuat.",C2,benar_salah,20,"Benar","Salah","","",A',
  '"Perintah SQL untuk mengambil data unik tanpa duplikasi adalah?",C2,isian,30,"","","","","SELECT DISTINCT"',
].join('\n');

function muatJson(kunci, bawaan) {
  try {
    const teks = localStorage.getItem(kunci);
    return teks ? JSON.parse(teks) : bawaan;
  } catch {
    return bawaan;
  }
}

function simpanJson(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch {
    // abaikan jika penyimpanan penuh
  }
}

function labelTipe(tipe) {
  if (tipe === 'pilihan_ganda') return 'Pilihan ganda';
  if (tipe === 'benar_salah') return 'Benar/salah';
  return 'Isian singkat';
}

function parseBarisCsv(baris) {
  const kolom = [];
  let nilai = '';
  let dalamKutip = false;
  for (let i = 0; i < baris.length; i += 1) {
    const ch = baris[i];
    if (ch === '"') {
      if (dalamKutip && baris[i + 1] === '"') {
        nilai += '"';
        i += 1;
      } else {
        dalamKutip = !dalamKutip;
      }
    } else if (ch === ',' && !dalamKutip) {
      kolom.push(nilai.trim());
      nilai = '';
    } else {
      nilai += ch;
    }
  }
  kolom.push(nilai.trim());
  return kolom;
}

function ubahCsvKeDaftarSoal(isiTeks, kuisId) {
  const barisList = isiTeks
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((b) => b.trim())
    .filter(Boolean);

  const hasil = [];
  for (const baris of barisList) {
    const kol = parseBarisCsv(baris);
    if (!kol[0] || kol[0].toLowerCase() === 'teks' || kol[0].toLowerCase() === 'pertanyaan') {
      continue;
    }
    const teks = kol[0];
    const bloomValid = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
    const bloomRaw = (kol[1] || 'C2').toUpperCase();
    const bloom = bloomValid.includes(bloomRaw) ? bloomRaw : 'C2';
    const tipeRaw = (kol[2] || 'pilihan_ganda').toLowerCase();
    const tipe = ['pilihan_ganda', 'benar_salah', 'isian'].includes(tipeRaw)
      ? tipeRaw
      : 'pilihan_ganda';
    const durasiDetik = Math.max(10, Math.min(180, Number(kol[3]) || 30));
    const kesulitan = ['C4', 'C5', 'C6'].includes(bloom)
      ? 'sulit'
      : bloom === 'C3'
        ? 'sedang'
        : 'mudah';

    if (tipe === 'isian') {
      const kunciIsian = kol[8] || kol[4] || 'Jawaban';
      hasil.push({
        kuisId,
        tipe,
        teks,
        bloom,
        kesulitan,
        durasiDetik,
        pembahasan: 'Diimpor dari berkas CSV.',
        kunciIsian,
        opsi: [],
      });
    } else if (tipe === 'benar_salah') {
      const kunciHuruf = (kol[8] || 'A').toUpperCase() === 'B' ? 'B' : 'A';
      hasil.push({
        kuisId,
        tipe,
        teks,
        bloom,
        kesulitan,
        durasiDetik,
        pembahasan: 'Diimpor dari berkas CSV.',
        opsi: [
          { huruf: 'A', teks: kol[4] || 'Benar', isKunci: kunciHuruf === 'A' },
          { huruf: 'B', teks: kol[5] || 'Salah', isKunci: kunciHuruf === 'B' },
        ],
      });
    } else {
      const hurufKunci = ['A', 'B', 'C', 'D'].includes((kol[8] || 'A').toUpperCase())
        ? kol[8].toUpperCase()
        : 'A';
      hasil.push({
        kuisId,
        tipe: 'pilihan_ganda',
        teks,
        bloom,
        kesulitan,
        durasiDetik,
        pembahasan: 'Diimpor dari berkas CSV.',
        opsi: [
          { huruf: 'A', teks: kol[4] || 'Opsi A', isKunci: hurufKunci === 'A' },
          { huruf: 'B', teks: kol[5] || 'Opsi B', isKunci: hurufKunci === 'B' },
          { huruf: 'C', teks: kol[6] || 'Opsi C', isKunci: hurufKunci === 'C' },
          { huruf: 'D', teks: kol[7] || 'Opsi D', isKunci: hurufKunci === 'D' },
        ],
      });
    }
  }
  return hasil;
}

export default function BerandaPage() {
  const navigate = useNavigate();
  const { profilGuru } = useOutletContext();
  const { daftarKuis, semuaSoal, statistik, memuat, error, muatUlang } = useKuis();

  const [daftarSesi, setDaftarSesi] = useState([]);
  const [daftarSmartboard, setDaftarSmartboard] = useState([]);
  const [indeksTips, setIndeksTips] = useState(0);
  const [pesanInfo, setPesanInfo] = useState('');
  const [ajakanDiterima, setAjakanDiterima] = useState(() => muatJson(KUNCI_AJAKAN, []));
  const [prosesAjakanId, setProsesAjakanId] = useState(null);
  const [imporState, setImporState] = useState(() =>
    muatJson(KUNCI_IMPOR, {
      tampil: false,
      namaFile: '',
      selesai: 0,
      total: 0,
      status: 'kosong',
    })
  );

  const inputFileRef = useRef(null);
  const batalImporRef = useRef(false);

  useEffect(() => {
    let aktif = true;
    Promise.all([ambilDaftarSesi(), ambilDaftarSmartboard()])
      .then(([sesi, sb]) => {
        if (!aktif) return;
        if (Array.isArray(sesi)) setDaftarSesi(sesi);
        if (Array.isArray(sb)) setDaftarSmartboard(sb);
      })
      .catch(() => {
        // biarkan kosong bila API belum tersedia
      });
    return () => {
      aktif = false;
    };
  }, []);

  const kuisUtama = daftarKuis[0] ?? null;
  const babAktif = kuisUtama?.bab ?? `Mapel ${profilGuru.mapel}`;
  const tigaSoalTerbaru = semuaSoal.slice(0, 3);
  const tipsAktif = DAFTAR_TIPS[indeksTips % DAFTAR_TIPS.length];

  const smartboardAktif = daftarSmartboard[0] ?? null;

  const sesiBerlangsung = daftarSesi.find((s) => s.status === 'berlangsung');
  const sesiSelesai = daftarSesi.find((s) => s.status === 'selesai');
  const kuisDraf = daftarKuis.filter((k) => k.status === 'draf');

  const daftarNotifikasi = [
    sesiBerlangsung
      ? {
          id: 'sesi-live',
          jenis: 'sukses',
          judul: 'Sesi berlangsung',
          sub: `${sesiBerlangsung.nama} · ${sesiBerlangsung.kelasNama || 'Informatika 2024'}`,
          to: '/guru/sesi',
        }
      : {
          id: 'sesi-done',
          jenis: 'sukses',
          judul: sesiSelesai ? 'Sesi selesai' : 'Belum ada sesi aktif',
          sub: sesiSelesai
            ? `${sesiSelesai.nama} · ${sesiSelesai.kelasNama || 'Informatika 2024'}`
            : 'Buat sesi game pertama dari Beranda',
          to: '/guru/sesi',
        },
    {
      id: 'kuis-draf',
      jenis: kuisDraf.length > 0 ? 'peringatan' : 'sukses',
      judul:
        kuisDraf.length > 0
          ? `${kuisDraf.length} kuis perlu review`
          : 'Semua kuis siap dipakai',
      sub:
        kuisDraf.length > 0
          ? kuisDraf[0].judul
          : `${statistik.kuisSiap} kuis aktif di Bank soal`,
      to: '/guru/bank-soal',
    },
    {
      id: 'smartboard',
      jenis: 'info',
      judul: smartboardAktif ? 'Smartboard terhubung' : 'Smartboard belum terhubung',
      sub: smartboardAktif
        ? smartboardAktif.nama.replace(/^Smartboard\s*·\s*/i, '')
        : 'Hubungkan lewat menu Pengaturan',
      to: '/guru/pengaturan',
    },
  ];

  async function handleTerimaAjakan(paket) {
    if (ajakanDiterima.includes(paket.id) || prosesAjakanId) return;
    const targetKuisId = kuisUtama?.id ?? 1;
    setProsesAjakanId(paket.id);
    setPesanInfo('');
    try {
      for (const s of paket.soal) {
        await simpanSoal({ ...s, kuisId: targetKuisId });
      }
      const daftarBaru = [...ajakanDiterima, paket.id];
      setAjakanDiterima(daftarBaru);
      simpanJson(KUNCI_AJAKAN, daftarBaru);
      await muatUlang();
      setPesanInfo(
        `${paket.soal.length} soal dari ${paket.nama} berhasil ditambahkan ke Bank soal.`
      );
    } catch (err) {
      setPesanInfo(err.message || 'Gagal menerima paket soal.');
    } finally {
      setProsesAjakanId(null);
    }
  }

  function handleUnduhContohCsv() {
    const blob = new Blob([CONTOH_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement('a');
    tautan.href = url;
    tautan.download = 'contoh_bank_soal_informatika.csv';
    tautan.click();
    URL.revokeObjectURL(url);
  }

  async function handlePilihFileCsv(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const isi = await file.text();
    const targetKuisId = kuisUtama?.id ?? 1;
    const daftarBaru = ubahCsvKeDaftarSoal(isi, targetKuisId);

    if (daftarBaru.length === 0) {
      setPesanInfo('Berkas CSV kosong atau format kolom belum sesuai contoh.');
      return;
    }

    batalImporRef.current = false;
    setImporState({
      tampil: true,
      namaFile: file.name,
      selesai: 0,
      total: daftarBaru.length,
      status: 'berjalan',
    });

    let tersimpan = 0;
    try {
      for (let i = 0; i < daftarBaru.length; i += 1) {
        if (batalImporRef.current) break;
        await simpanSoal(daftarBaru[i]);
        tersimpan += 1;
        setImporState({
          tampil: true,
          namaFile: file.name,
          selesai: tersimpan,
          total: daftarBaru.length,
          status: 'berjalan',
        });
      }

      const statusAkhir = batalImporRef.current ? 'dibatalkan' : 'selesai';
      const ringkasan = {
        tampil: true,
        namaFile: file.name,
        selesai: tersimpan,
        total: daftarBaru.length,
        status: statusAkhir,
      };
      setImporState(ringkasan);
      simpanJson(KUNCI_IMPOR, ringkasan);
      await muatUlang();
      setPesanInfo(
        statusAkhir === 'dibatalkan'
          ? `Impor dibatalkan. ${tersimpan} dari ${daftarBaru.length} soal sempat tersimpan.`
          : `Impor CSV berhasil: ${tersimpan} soal baru ditambahkan ke ${kuisUtama?.judul || 'Bank soal'}.`
      );
    } catch (err) {
      setImporState((prev) => ({ ...prev, status: 'gagal' }));
      setPesanInfo(err.message || 'Terjadi kesalahan saat mengimpor CSV.');
    }
  }

  function handleBatalAtauTutupImpor() {
    if (imporState.status === 'berjalan') {
      batalImporRef.current = true;
      return;
    }
    const baru = { ...imporState, tampil: false };
    setImporState(baru);
    simpanJson(KUNCI_IMPOR, baru);
  }

  const persenImpor =
    imporState.total === 0
      ? 0
      : Math.round((imporState.selesai / imporState.total) * 100);

  return (
    <>
      <div className="beranda-kolom-utama">
        {pesanInfo && (
          <div className="banner-info" role="status">
            <span>{pesanInfo}</span>
            <button
              type="button"
              className="banner-tutup"
              onClick={() => setPesanInfo('')}
              aria-label="Tutup pemberitahuan"
            >
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="pesan-error" role="alert">
            <span>{error} </span>
            <button type="button" className="btn-link-tambah" onClick={muatUlang}>
              Muat ulang
            </button>
          </div>
        )}

        <section className="hero-banner" aria-label="Banner beranda guru">
          <div className="hero-kiri">
            <h1 className="hero-judul">
              Ubah bab jadi
              <br />
              arena kelas
            </h1>
            <Link to="/guru/sesi/baru" className="btn-hero btn-link-polos">
              <span>Buat sesi game</span>
              <span className="btn-hero-panah" aria-hidden="true">
                →
              </span>
            </Link>
          </div>

          <div className="hero-grid" aria-hidden="true">
            <div className="petak petak-a">A</div>
            <div className="petak petak-a" />
            <div className="petak petak-kosong" />
            <div className="petak petak-b">B</div>
            <div className="petak petak-kosong" />
            <div className="petak petak-bintang">★</div>
            <div className="petak petak-kosong" />
            <div className="petak petak-b" />
            <div className="petak petak-c">C</div>
            <div className="petak petak-kosong" />
            <div className="petak petak-d" />
            <div className="petak petak-d">D</div>
          </div>
        </section>

        <section className="grid-statistik" aria-label="Statistik bank soal">
          <StatCard
            to="/guru/bank-soal"
            judul="Total soal"
            sub={babAktif}
            nilai={`${statistik.totalSoal} soal`}
            warna="oranye"
            persen={Math.min(100, statistik.totalSoal * 8)}
            ikon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h10" strokeLinecap="round" />
              </svg>
            }
          />
          <StatCard
            to="/guru/bank-soal"
            judul="Kuis siap"
            sub="Siap dipakai di game"
            nilai={`${statistik.kuisSiap} dari ${statistik.totalKuis}`}
            warna="mint"
            persen={statistik.persenSiap}
            ikon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <StatCard
            to="/guru/laporan"
            judul="Soal HOTS"
            sub="Level C4–C6"
            nilai={`${statistik.persenHots}%`}
            warna="biru"
            persen={statistik.persenHots}
            ikon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z" strokeLinejoin="round" />
              </svg>
            }
          />
        </section>

        <section className="kolom-template" aria-label="Template game">
          {TEMPLATE_GAME.map((tpl) => (
            <div key={tpl.id} className="kartu-template">
              <div className={`template-thumb ${tpl.warnaKelas}`}>{tpl.kode}</div>
              <div className="template-info">
                <div className="template-nama">{tpl.nama}</div>
                <div className="template-desc">{tpl.deskripsi}</div>
                <button
                  type="button"
                  className="btn-pakai"
                  onClick={() => navigate(`/guru/sesi/baru?template=${tpl.id}`)}
                >
                  Pakai
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className="kartu-daftar-soal" aria-labelledby="h-soal-terbaru">
          <div className="daftar-soal-header">
            <h2 id="h-soal-terbaru" className="judul-bagian">
              Soal terbaru · {kuisUtama ? kuisUtama.bab.split('·')[0].trim() : profilGuru.mapel}
            </h2>
            <Link to="/guru/soal/baru" className="btn-link-tambah btn-link-polos">
              + Tambah soal
            </Link>
          </div>

          {memuat ? (
            <p className="teks-kosong">Memuat daftar soal terbaru…</p>
          ) : tigaSoalTerbaru.length === 0 ? (
            <p className="teks-kosong">
              Belum ada soal. Klik &ldquo;+ Tambah soal&rdquo; atau impor berkas CSV.
            </p>
          ) : (
            <div className="daftar-soal-list">
              {tigaSoalTerbaru.map((item) => (
                <div key={item.id} className="baris-soal">
                  <BloomBadge bloom={item.bloom} />
                  <div className="soal-info">
                    <div className="soal-teks">{item.teks}</div>
                    <div className="soal-meta">{labelTipe(item.tipe)}</div>
                  </div>
                  <span className="soal-durasi-kanan">{item.durasiDetik} dtk</span>
                  <button
                    type="button"
                    className="btn-edit"
                    onClick={() => navigate(`/guru/soal/${item.id}/edit`)}
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="beranda-footer-soal">
            <span className="soal-meta">
              Menampilkan {tigaSoalTerbaru.length} dari {semuaSoal.length} soal
            </span>
            <Link to="/guru/bank-soal" className="btn-link-tambah btn-link-polos">
              Buka semua di Bank soal →
            </Link>
          </div>
        </section>

        <section className="bagian-impor" aria-labelledby="h-impor">
          <div className="daftar-soal-header">
            <h2 id="h-impor" className="judul-bagian">
              Impor terakhir
            </h2>
            <div className="impor-aksi-atas">
              <button
                type="button"
                className="btn-link-tambah"
                onClick={handleUnduhContohCsv}
              >
                Unduh contoh CSV
              </button>
              <button
                type="button"
                className="btn-aksi-lembut"
                onClick={() => inputFileRef.current?.click()}
                disabled={imporState.status === 'berjalan'}
              >
                Impor CSV
              </button>
              <input
                ref={inputFileRef}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={handlePilihFileCsv}
              />
            </div>
          </div>

          {imporState.tampil ? (
            <div className="kartu-impor">
              <div className="impor-badge">CSV</div>
              <div className="impor-nama">{imporState.namaFile}</div>
              <div className="impor-progres">
                <div className="impor-ket">
                  {persenImpor}% · {imporState.selesai} dari {imporState.total} soal
                </div>
                <div className="stat-bar">
                  <div
                    className={
                      imporState.status === 'selesai'
                        ? 'stat-bar-isi stat-bar-mint'
                        : 'stat-bar-isi stat-bar-biru'
                    }
                    style={{ width: `${persenImpor}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                className="btn-bahaya"
                onClick={handleBatalAtauTutupImpor}
              >
                {imporState.status === 'berjalan' ? 'Batal' : 'Tutup'}
              </button>
            </div>
          ) : (
            <div className="kartu-impor">
              <div className="impor-badge">CSV</div>
              <div className="impor-nama impor-nama-redup">
                Belum ada riwayat impor aktif. Pilih berkas CSV untuk menambah banyak soal sekaligus.
              </div>
            </div>
          )}
        </section>
      </div>

      <aside className="panel-kanan" aria-label="Panel samping">
        <div className="panel-kanan-dalam">
          <section className="panel-blok" aria-labelledby="h-notif">
            <div className="panel-header">
              <h2 id="h-notif" className="panel-judul">
                Notifikasi
              </h2>
              <Link
                to="/guru/sesi"
                className="panel-panah btn-link-polos"
                aria-label="Lihat semua notifikasi sesi"
              >
                →
              </Link>
            </div>

            <div className="notif-list">
              {daftarNotifikasi.map((n) => (
                <Link key={n.id} to={n.to} className="notif-item notif-item-tautan">
                  <div
                    className={
                      n.jenis === 'sukses'
                        ? 'notif-ikon stat-ikon-mint'
                        : n.jenis === 'peringatan'
                          ? 'notif-ikon stat-ikon-oranye'
                          : 'notif-ikon stat-ikon-biru'
                    }
                    aria-hidden="true"
                  >
                    {n.jenis === 'sukses' ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : n.jenis === 'peringatan' ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18.5A2 2 0 0 0 3.5 21.5h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="12" rx="2" />
                        <path d="M8 20h8M12 16v4" strokeLinecap="round" />
                      </svg>
                    )}
                  </div>
                  <div className="notif-teks">
                    <div className="notif-judul">{n.judul}</div>
                    <div className="notif-sub">{n.sub}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <div className="panel-garis" aria-hidden="true" />

          <section className="panel-blok" aria-labelledby="h-tips">
            <div className="panel-header">
              <h2 id="h-tips" className="panel-judul">
                Tips hari ini
              </h2>
              <button
                type="button"
                className="btn-panah panel-panah"
                onClick={() => setIndeksTips((prev) => prev + 1)}
                title="Lihat tips berikutnya"
                aria-label="Tips berikutnya"
              >
                →
              </button>
            </div>
            <div className="kartu-tips">
              <div className="tips-thumb" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5.14v14l11-7-11-7z" />
                </svg>
              </div>
              <div className="tips-konten">
                <div className="tips-judul">{tipsAktif.judul}</div>
                <div className="tips-desc">{tipsAktif.isi}</div>
              </div>
            </div>
          </section>

          <div className="panel-garis" aria-hidden="true" />

          <section className="panel-blok" aria-labelledby="h-ajakan">
            <div className="panel-header">
              <h2 id="h-ajakan" className="panel-judul">
                Ajakan berbagi soal
              </h2>
              <Link
                to="/guru/bank-soal"
                className="panel-panah btn-link-polos"
                aria-label="Lihat bank soal"
              >
                →
              </Link>
            </div>
            <div className="ajakan-list">
              {PAKET_AJAKAN.map((item) => {
                const sudahDiterima = ajakanDiterima.includes(item.id);
                const sedangProses = prosesAjakanId === item.id;
                return (
                  <div key={item.id} className="kartu-kolab">
                    <div className={`kolab-avatar ${item.warna}`}>{item.inisial}</div>
                    <div className="kolab-info">
                      <div className="kolab-nama">{item.nama}</div>
                      <div className="kolab-sub">{item.sub}</div>
                      <button
                        type="button"
                        disabled={sudahDiterima || sedangProses}
                        className={
                          sudahDiterima
                            ? 'btn-terima btn-terima-selesai'
                            : 'btn-terima'
                        }
                        onClick={() => handleTerimaAjakan(item)}
                      >
                        {sedangProses
                          ? 'Menyimpan…'
                          : sudahDiterima
                            ? 'Diterima'
                            : 'Terima'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}
