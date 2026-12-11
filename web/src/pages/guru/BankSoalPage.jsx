import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import KuisCard from '../../components/guru/KuisCard.jsx';
import SoalTable from '../../components/guru/SoalTable.jsx';
import { useKuis } from '../../hooks/useKuis.js';

const FILTER_BLOOM_SOAL = [
  { id: 'semua', label: 'Semua Bloom' },
  { id: 'c12', label: 'C1–C2' },
  { id: 'c3', label: 'C3' },
  { id: 'c46', label: 'C4–C6' },
];

export default function BankSoalPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const soalSectionRef = useRef(null);

  const {
    daftarKuis,
    memuat,
    error: errorMuat,
    muatUlang,
    tambahKuisBaru,
    editKuis,
    gantiStatusKuis,
    buangKuis,
    buangSoal,
  } = useKuis();

  const kuisIdUrl = Number(searchParams.get('kuisId')) || null;
  const [cariKuis, setCariKuis] = useState('');
  const [filterTab, setFilterTab] = useState('semua');
  const [idKuisAktif, setIdKuisAktif] = useState(kuisIdUrl);

  const [cariSoal, setCariSoal] = useState('');
  const [filterBloom, setFilterBloom] = useState('semua');
  const [idHapusKuis, setIdHapusKuis] = useState(null);

  const [modeFormKuis, setModeFormKuis] = useState(null); // null | 'baru' | 'edit'
  const [idKuisDiedit, setIdKuisDiedit] = useState(null);
  const [judulKuis, setJudulKuis] = useState('');
  const [babKuis, setBabKuis] = useState('');
  const [kelasSasaran, setKelasSasaran] = useState('IF-2024');
  const [statusKuis, setStatusKuis] = useState('draf');
  const [menyimpanKuis, setMenyimpanKuis] = useState(false);

  const [pesan, setPesan] = useState('');
  const [pesanError, setPesanError] = useState('');

  const jumlahSiap = daftarKuis.filter((k) => k.status === 'siap').length;
  const jumlahDraf = daftarKuis.filter((k) => k.status === 'draf').length;

  const tabFilter = [
    { id: 'semua', label: `Semua (${daftarKuis.length})` },
    { id: 'siap', label: `Siap (${jumlahSiap})` },
    { id: 'draf', label: `Draf (${jumlahDraf})` },
  ];

  const kuisTersaring = daftarKuis.filter((k) => {
    const q = cariKuis.trim().toLowerCase();
    const cocokCari =
      q === '' ||
      k.judul.toLowerCase().includes(q) ||
      k.bab.toLowerCase().includes(q) ||
      k.mapel.toLowerCase().includes(q) ||
      (k.kelasSasaran ?? '').toLowerCase().includes(q);
    const cocokStatus = filterTab === 'semua' || k.status === filterTab;
    return cocokCari && cocokStatus;
  });

  const kuisDipilih =
    kuisTersaring.find((k) => k.id === idKuisAktif) ?? kuisTersaring[0] ?? null;

  const soalKuisAktif = (kuisDipilih?.soal ?? []).filter((s) => {
    const q = cariSoal.trim().toLowerCase();
    const cocokTeks = q === '' || s.teks.toLowerCase().includes(q);
    const cocokBloom =
      filterBloom === 'semua' ||
      (filterBloom === 'c12' && (s.bloom === 'C1' || s.bloom === 'C2')) ||
      (filterBloom === 'c3' && s.bloom === 'C3') ||
      (filterBloom === 'c46' && ['C4', 'C5', 'C6'].includes(s.bloom));
    return cocokTeks && cocokBloom;
  });

  function handlePilihKuis(id, gulirKeTabel = false) {
    setIdKuisAktif(id);
    setCariSoal('');
    setFilterBloom('semua');
    setSearchParams({ kuisId: String(id) }, { replace: true });
    if (gulirKeTabel) {
      requestAnimationFrame(() => {
        soalSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function handleBukaFormBaru() {
    if (modeFormKuis === 'baru') {
      setModeFormKuis(null);
      return;
    }
    setModeFormKuis('baru');
    setIdKuisDiedit(null);
    setJudulKuis('');
    setBabKuis('');
    setKelasSasaran('IF-2024');
    setStatusKuis('draf');
    setPesanError('');
  }

  function handleBukaFormEdit(kuis) {
    setModeFormKuis('edit');
    setIdKuisDiedit(kuis.id);
    setJudulKuis(kuis.judul);
    setBabKuis(kuis.bab);
    setKelasSasaran(kuis.kelasSasaran || 'IF-2024');
    setStatusKuis(kuis.status || 'draf');
    setPesanError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSimpanFormKuis(e) {
    e.preventDefault();
    if (!judulKuis.trim()) {
      setPesanError('Judul kuis wajib diisi.');
      return;
    }
    setPesanError('');
    setMenyimpanKuis(true);
    try {
      if (modeFormKuis === 'edit' && idKuisDiedit) {
        await editKuis(idKuisDiedit, {
          judul: judulKuis.trim(),
          bab: babKuis.trim() || 'Bab Informatika',
          kelasSasaran: kelasSasaran.trim() || 'IF-2024',
          status: statusKuis,
        });
        setPesan('Perubahan kuis berhasil disimpan.');
      } else {
        const baru = await tambahKuisBaru({
          judul: judulKuis.trim(),
          bab: babKuis.trim() || `Bab ${daftarKuis.length + 1} · Informatika`,
          kelasSasaran: kelasSasaran.trim() || 'IF-2024',
          status: statusKuis,
        });
        if (baru?.id) {
          setIdKuisAktif(baru.id);
          setSearchParams({ kuisId: String(baru.id) }, { replace: true });
        }
        setPesan('Kuis baru berhasil dibuat.');
      }
      setModeFormKuis(null);
      setIdKuisDiedit(null);
      setJudulKuis('');
      setBabKuis('');
    } catch (err) {
      setPesanError(err.message || 'Gagal menyimpan kuis.');
    } finally {
      setMenyimpanKuis(false);
    }
  }

  async function handleToggleStatusKuis(id, statusBaru) {
    setPesanError('');
    try {
      await gantiStatusKuis(id, statusBaru);
      setPesan(
        statusBaru === 'siap'
          ? 'Status kuis diubah menjadi Siap dipakai di sesi.'
          : 'Status kuis dikembalikan ke Draf.'
      );
    } catch (err) {
      setPesanError(err.message || 'Gagal mengubah status kuis.');
    }
  }

  async function handleKonfirmasiHapusKuis(id) {
    setPesanError('');
    try {
      await buangKuis(id);
      setIdHapusKuis(null);
      if (idKuisAktif === id) setIdKuisAktif(null);
      setPesan('Kuis beserta seluruh soalnya berhasil dihapus.');
    } catch (err) {
      setPesanError(err.message || 'Gagal menghapus kuis.');
    }
  }

  async function handleHapusSoal(id) {
    setPesanError('');
    try {
      await buangSoal(id);
      setPesan('Soal berhasil dihapus dari kuis.');
    } catch (err) {
      setPesanError(err.message || 'Gagal menghapus soal.');
    }
  }

  const linkTambahSoal = kuisDipilih
    ? `/guru/soal/baru?kuisId=${kuisDipilih.id}`
    : '/guru/soal/baru';

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Bank soal</h1>
          <p className="sub-ket">
            Kuis adalah kumpulan soal per bab. Satu kuis bisa dipakai di banyak sesi game.
          </p>
        </div>
        <div className="sesi-aksi">
          <Link to={linkTambahSoal} className="btn-sekunder-besar btn-link-polos">
            + Tambah soal
          </Link>
          <button
            type="button"
            className="btn-utama-besar"
            onClick={handleBukaFormBaru}
          >
            {modeFormKuis === 'baru' ? 'Tutup form' : '+ Kuis baru'}
          </button>
        </div>
      </div>

      {pesan !== '' && (
        <div className="banner-info" role="status">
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

      {(pesanError !== '' || errorMuat !== '') && (
        <div className="pesan-error" role="alert">
          <span>{pesanError || errorMuat} </span>
          {errorMuat && (
            <button type="button" className="btn-link-tambah" onClick={muatUlang}>
              Muat ulang
            </button>
          )}
        </div>
      )}

      {modeFormKuis && (
        <section className="kartu-konten" aria-label="Form kuis">
          <div className="daftar-soal-header">
            <h2 className="judul-bagian">
              {modeFormKuis === 'edit' ? 'Edit kuis' : 'Buat kuis baru'}
            </h2>
            <button
              type="button"
              className="btn-link-tambah"
              onClick={() => setModeFormKuis(null)}
            >
              Batal
            </button>
          </div>
          <form className="grid-form-kuis" onSubmit={handleSimpanFormKuis}>
            <input
              type="text"
              className="input-cari"
              placeholder="Judul kuis (mis. REST API & MySQL)"
              value={judulKuis}
              onChange={(e) => setJudulKuis(e.target.value)}
            />
            <input
              type="text"
              className="input-cari"
              placeholder="Bab (mis. Bab 4 · Backend Express)"
              value={babKuis}
              onChange={(e) => setBabKuis(e.target.value)}
            />
            <input
              type="text"
              className="input-cari"
              placeholder="Kelas sasaran (mis. IF-2024)"
              value={kelasSasaran}
              onChange={(e) => setKelasSasaran(e.target.value)}
            />
            <select
              className="select-filter"
              value={statusKuis}
              onChange={(e) => setStatusKuis(e.target.value)}
              aria-label="Status kuis"
            >
              <option value="draf">Draf</option>
              <option value="siap">Siap</option>
            </select>
            <button
              type="submit"
              className="btn-utama"
              disabled={menyimpanKuis}
            >
              {menyimpanKuis
                ? 'Menyimpan…'
                : modeFormKuis === 'edit'
                  ? 'Simpan perubahan'
                  : 'Simpan kuis'}
            </button>
          </form>
        </section>
      )}

      <div className="baris-pill-filter">
        <input
          type="search"
          className="input-cari-putih"
          placeholder="Cari kuis atau bab…"
          value={cariKuis}
          onChange={(e) => setCariKuis(e.target.value)}
        />
        {tabFilter.map((t) => (
          <button
            key={t.id}
            type="button"
            className={filterTab === t.id ? 'pill-tab pill-tab-aktif' : 'pill-tab'}
            onClick={() => setFilterTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {memuat ? (
        <p className="teks-kosong">Memuat daftar kuis…</p>
      ) : kuisTersaring.length === 0 ? (
        <section className="kartu-konten">
          <p className="teks-kosong">
            Tidak ada kuis yang cocok dengan pencarian atau filter.
          </p>
        </section>
      ) : (
        <>
          <div className="grid-kuis-tiga">
            {kuisTersaring.map((kuis, idx) => (
              <KuisCard
                key={kuis.id}
                kuis={kuis}
                indeks={idx}
                aktif={kuisDipilih?.id === kuis.id}
                konfirmasiHapus={idHapusKuis === kuis.id}
                onPilih={handlePilihKuis}
                onEdit={handleBukaFormEdit}
                onToggleStatus={handleToggleStatusKuis}
                onMintaHapus={(id) => setIdHapusKuis(id)}
                onKonfirmasiHapus={handleKonfirmasiHapusKuis}
                onBatalHapus={() => setIdHapusKuis(null)}
              />
            ))}
          </div>

          <div className="bloom-legenda">
            <span className="legenda-item">
              <span className="legenda-titik segmen-c12" />
              <span>C1–C2</span>
            </span>
            <span className="legenda-item">
              <span className="legenda-titik segmen-c3" />
              <span>C3</span>
            </span>
            <span className="legenda-item">
              <span className="legenda-titik segmen-c46" />
              <span>C4–C6 (HOTS)</span>
            </span>
          </div>
        </>
      )}

      {kuisDipilih && (
        <section
          ref={soalSectionRef}
          className="kartu-konten"
          aria-labelledby="h-soal-kuis"
        >
          <div className="daftar-soal-header">
            <div>
              <h2 id="h-soal-kuis" className="judul-bagian">
                Soal dalam kuis: {kuisDipilih.judul}
              </h2>
              <p className="sub-ket">
                {kuisDipilih.mapel} · {kuisDipilih.kelasSasaran} ·{' '}
                {kuisDipilih.soal?.length ?? 0} soal (klik teks soal untuk pratinjau kunci &amp; pembahasan)
              </p>
            </div>
            <div className="sesi-aksi">
              <button
                type="button"
                className="btn-pakai-sesi"
                onClick={() => navigate(`/guru/sesi/baru?kuisId=${kuisDipilih.id}`)}
              >
                Pakai di sesi
              </button>
              <button
                type="button"
                className="btn-tambah-ke-kuis"
                onClick={() => navigate(`/guru/soal/baru?kuisId=${kuisDipilih.id}`)}
              >
                + Tambah soal ke kuis
              </button>
            </div>
          </div>

          {(kuisDipilih.soal?.length ?? 0) > 0 && (
            <div className="baris-filter-soal-kuis">
              <input
                type="search"
                className="input-cari"
                style={{ maxWidth: 280 }}
                placeholder="Cari teks soal di kuis ini…"
                value={cariSoal}
                onChange={(e) => setCariSoal(e.target.value)}
              />
              <div className="grup-filter-bloom">
                {FILTER_BLOOM_SOAL.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={
                      filterBloom === f.id
                        ? 'pill-bloom-filter pill-bloom-filter-aktif'
                        : 'pill-bloom-filter'
                    }
                    onClick={() => setFilterBloom(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <SoalTable
            daftarSoal={soalKuisAktif}
            onEdit={(id) => navigate(`/guru/soal/${id}/edit`)}
            onHapus={handleHapusSoal}
          />
        </section>
      )}
    </div>
  );
}
