import { useCallback, useEffect, useRef, useState } from 'react';
import SiswaTable from '../../components/guru/SiswaTable.jsx';
import {
  ambilDaftarKelas,
  buatKelas,
  ubahKelas,
  hapusKelas,
  tambahSiswa,
  ubahSiswa,
  hapusSiswa,
} from '../../services/api.js';
import { DAFTAR_TIM } from '../../theme/tokens.js';

const CONTOH_CSV_SISWA = [
  'nama,nis,tim',
  'Rizky Pratama,2455202101,C',
  'Siti Rahmawati,2455202102,D',
].join('\n');

function acakArray(daftar) {
  const salinan = [...daftar];
  for (let i = salinan.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [salinan[i], salinan[j]] = [salinan[j], salinan[i]];
  }
  return salinan;
}

export default function KelasSiswaPage() {
  const [daftarKelas, setDaftarKelas] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [idKelasAktif, setIdKelasAktif] = useState(null);

  const [tampilFormKelas, setTampilFormKelas] = useState(false);
  const [tampilEditKelas, setTampilEditKelas] = useState(false);
  const [konfirmasiHapusKelas, setKonfirmasiHapusKelas] = useState(false);
  const [tampilFormSiswa, setTampilFormSiswa] = useState(false);

  const [namaKelas, setNamaKelas] = useState('');
  const [tahunAjaran, setTahunAjaran] = useState('2025/2026');
  const [namaKelasEdit, setNamaKelasEdit] = useState('');
  const [tahunAjaranEdit, setTahunAjaranEdit] = useState('2025/2026');

  const [namaSiswa, setNamaSiswa] = useState('');
  const [nisSiswa, setNisSiswa] = useState('');
  const [timDefault, setTimDefault] = useState('A');

  const [kodeTersalin, setKodeTersalin] = useState(false);
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');
  const inputCsvRef = useRef(null);

  const muatUlang = useCallback(async () => {
    setError('');
    try {
      const data = await ambilDaftarKelas();
      const daftar = Array.isArray(data) ? data : [];
      setDaftarKelas(daftar);
      setIdKelasAktif((prev) =>
        daftar.some((k) => k.id === prev) ? prev : daftar[0]?.id ?? null
      );
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar kelas dan siswa.');
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    ambilDaftarKelas()
      .then((data) => {
        if (!aktif) return;
        const daftar = Array.isArray(data) ? data : [];
        setDaftarKelas(daftar);
        setIdKelasAktif((prev) =>
          daftar.some((k) => k.id === prev) ? prev : daftar[0]?.id ?? null
        );
        setError('');
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat daftar kelas dan siswa.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  const kelasAktif =
    daftarKelas.find((k) => k.id === idKelasAktif) ?? daftarKelas[0] ?? null;

  function handlePilihKelas(id) {
    setIdKelasAktif(id);
    setTampilEditKelas(false);
    setKonfirmasiHapusKelas(false);
    setError('');
  }

  function handleSalinKode(kode) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(kode).catch(() => {});
    }
    setKodeTersalin(true);
    window.setTimeout(() => setKodeTersalin(false), 1800);
  }

  async function handleTambahKelas(e) {
    e.preventDefault();
    if (!namaKelas.trim()) {
      setError('Nama kelas wajib diisi.');
      return;
    }
    setError('');
    try {
      const baru = await buatKelas({ nama: namaKelas.trim(), tahunAjaran });
      setNamaKelas('');
      setTampilFormKelas(false);
      await muatUlang();
      if (baru?.id) setIdKelasAktif(baru.id);
      setPesan(`Kelas ${baru.nama} dibuat dengan kode ${baru.kodeGabung}.`);
    } catch (err) {
      setError(err.message || 'Gagal membuat kelas baru.');
    }
  }

  function handleBukaEditKelas() {
    if (!kelasAktif) return;
    if (tampilEditKelas) {
      setTampilEditKelas(false);
      setKonfirmasiHapusKelas(false);
      return;
    }
    setNamaKelasEdit(kelasAktif.nama);
    setTahunAjaranEdit(kelasAktif.tahunAjaran || '2025/2026');
    setKonfirmasiHapusKelas(false);
    setTampilFormSiswa(false);
    setTampilEditKelas(true);
  }

  async function handleSimpanEditKelas(e) {
    e.preventDefault();
    if (!kelasAktif || !namaKelasEdit.trim()) {
      setError('Nama kelas wajib diisi.');
      return;
    }
    setError('');
    try {
      await ubahKelas(kelasAktif.id, {
        nama: namaKelasEdit.trim(),
        tahunAjaran: tahunAjaranEdit.trim() || '2025/2026',
      });
      setTampilEditKelas(false);
      await muatUlang();
      setPesan('Data kelas berhasil diperbarui.');
    } catch (err) {
      setError(err.message || 'Gagal memperbarui data kelas.');
    }
  }

  async function handleHapusKelasAktif() {
    if (!kelasAktif) return;
    setError('');
    try {
      await hapusKelas(kelasAktif.id);
      setTampilEditKelas(false);
      setKonfirmasiHapusKelas(false);
      await muatUlang();
      setPesan(`Kelas ${kelasAktif.nama} berhasil dihapus.`);
    } catch (err) {
      setError(err.message || 'Gagal menghapus kelas.');
    }
  }

  async function handleTambahSiswa(e) {
    e.preventDefault();
    if (!kelasAktif) return;
    if (!namaSiswa.trim() || !nisSiswa.trim()) {
      setError('Nama lengkap dan NIM/NIS wajib diisi.');
      return;
    }
    try {
      setError('');
      await tambahSiswa(kelasAktif.id, {
        nama: namaSiswa.trim(),
        nis: nisSiswa.trim(),
        timDefault,
      });
      setNamaSiswa('');
      setNisSiswa('');
      setTampilFormSiswa(false);
      await muatUlang();
      setPesan('Siswa berhasil ditambahkan.');
    } catch (err) {
      setError(err.message || 'Gagal menambahkan siswa.');
    }
  }

  async function handleEditSiswa(id, dataBaru) {
    setError('');
    try {
      await ubahSiswa(id, dataBaru);
      await muatUlang();
      setPesan('Data siswa berhasil diperbarui.');
    } catch (err) {
      setError(err.message || 'Gagal memperbarui data siswa.');
    }
  }

  async function handleHapusSiswa(id) {
    setError('');
    try {
      await hapusSiswa(id);
      await muatUlang();
      setPesan('Siswa berhasil dihapus dari kelas.');
    } catch (err) {
      setError(err.message || 'Gagal menghapus siswa.');
    }
  }

  async function handleBagiTimAcak() {
    if (!kelasAktif || kelasAktif.siswa.length === 0) return;
    setError('');
    try {
      const kodeTim = ['A', 'B', 'C', 'D'];
      const acak = acakArray(kelasAktif.siswa);
      await Promise.all(
        acak.map((s, idx) =>
          ubahSiswa(s.id, { timDefault: kodeTim[idx % kodeTim.length] })
        )
      );
      await muatUlang();
      setPesan('Tim default siswa berhasil dibagi ulang secara merata (A–D).');
    } catch (err) {
      setError(err.message || 'Gagal membagi tim siswa.');
    }
  }

  function handleUnduhContohCsvSiswa() {
    const blob = new Blob([CONTOH_CSV_SISWA], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contoh_daftar_siswa.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImporCsvSiswa(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !kelasAktif) return;

    const teks = await file.text();
    const barisList = teks
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);

    const timValid = ['A', 'B', 'C', 'D'];
    let berhasil = 0;
    let dilewati = 0;

    setError('');
    for (let i = 0; i < barisList.length; i += 1) {
      const bagian = barisList[i].split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
      if (!bagian[0] || bagian[0].toLowerCase() === 'nama') continue;
      const nama = bagian[0];
      const nis = bagian[1] || '';
      const timRaw = (bagian[2] || '').toUpperCase();
      const tim = timValid.includes(timRaw) ? timRaw : timValid[berhasil % 4];
      if (!nis) {
        dilewati += 1;
        continue;
      }
      try {
        await tambahSiswa(kelasAktif.id, { nama, nis, timDefault: tim });
        berhasil += 1;
      } catch {
        dilewati += 1;
      }
    }

    await muatUlang();
    if (berhasil > 0) {
      setPesan(
        `Impor CSV selesai: ${berhasil} siswa ditambahkan${dilewati > 0 ? `, ${dilewati} baris dilewati (duplikat/kosong)` : ''}.`
      );
    } else {
      setError('Tidak ada siswa baru yang tersimpan dari berkas CSV (cek format nama,nis,tim).');
    }
  }

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Kelas &amp; siswa</h1>
          <p className="sub-ket">
            Siswa bergabung ke kelas dengan kode kelas. Tim default dipakai otomatis di Rebut Sawah.
          </p>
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

      {error !== '' && (
        <div className="pesan-error" role="alert">
          <span>{error} </span>
          <button type="button" className="btn-link-tambah" onClick={muatUlang}>
            Muat ulang
          </button>
        </div>
      )}

      <div className="grid-master-detail">
        <div className="kolom-daftar-kelas">
          <div className="daftar-soal-header">
            <h2 className="judul-bagian">Kelas saya</h2>
            <button
              type="button"
              className="btn-toolbar-biru"
              onClick={() => setTampilFormKelas((prev) => !prev)}
            >
              {tampilFormKelas ? 'Tutup' : '+ Kelas'}
            </button>
          </div>

          {tampilFormKelas && (
            <form className="kartu-konten form-inline-blok" onSubmit={handleTambahKelas}>
              <input
                type="text"
                className="input-cari"
                placeholder="Nama kelas (mis. Informatika 2025)"
                value={namaKelas}
                onChange={(e) => setNamaKelas(e.target.value)}
              />
              <input
                type="text"
                className="input-cari"
                placeholder="Tahun ajaran"
                value={tahunAjaran}
                onChange={(e) => setTahunAjaran(e.target.value)}
              />
              <button type="submit" className="btn-utama">
                Simpan kelas
              </button>
            </form>
          )}

          {memuat ? (
            <p className="teks-kosong">Memuat kelas…</p>
          ) : (
            <div className="daftar-kelas-list">
              {daftarKelas.map((k) => {
                const aktif = kelasAktif?.id === k.id;
                return (
                  <button
                    key={k.id}
                    type="button"
                    className={
                      aktif
                        ? 'kartu-kelas-item kartu-kelas-item-aktif'
                        : 'kartu-kelas-item'
                    }
                    onClick={() => handlePilihKelas(k.id)}
                  >
                    <div className="kuis-stat-baris" style={{ width: '100%' }}>
                      <span className="kelas-nama">{k.nama}</span>
                      <span className="kolom-sekunder">{k.siswa.length} siswa</span>
                    </div>
                    <span className="kelas-meta">
                      Kode bergabung: <strong>{k.kodeGabung}</strong>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <section className="kartu-konten">
          {kelasAktif ? (
            <>
              <div className="kelas-detail-kepala">
                <div>
                  <h2 className="kelas-detail-judul">{kelasAktif.nama}</h2>
                  <div className="kelas-detail-meta">
                    <span>
                      Informatika · {kelasAktif.tahunAjaran} · {kelasAktif.siswa.length} siswa · kode bergabung{' '}
                      <strong>{kelasAktif.kodeGabung}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn-salin-kode"
                      onClick={() => handleSalinKode(kelasAktif.kodeGabung)}
                    >
                      {kodeTersalin ? 'Tersalin ✓' : 'Salin kode'}
                    </button>
                  </div>
                </div>

                <div className="toolbar-kelas-aksi">
                  <button
                    type="button"
                    className="btn-toolbar-putih"
                    onClick={handleBukaEditKelas}
                  >
                    {tampilEditKelas ? 'Tutup edit' : 'Edit kelas'}
                  </button>
                  <button
                    type="button"
                    className="btn-toolbar-putih"
                    onClick={() => inputCsvRef.current?.click()}
                  >
                    Impor CSV
                  </button>
                  <input
                    ref={inputCsvRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    onChange={handleImporCsvSiswa}
                  />
                  <button
                    type="button"
                    className="btn-toolbar-putih"
                    onClick={handleBagiTimAcak}
                  >
                    Bagi tim acak
                  </button>
                  <button
                    type="button"
                    className="btn-toolbar-biru"
                    onClick={() => {
                      setTampilEditKelas(false);
                      setTampilFormSiswa((prev) => !prev);
                    }}
                  >
                    + Tambah siswa
                  </button>
                  <button
                    type="button"
                    className="btn-link-tambah"
                    onClick={handleUnduhContohCsvSiswa}
                  >
                    Contoh CSV
                  </button>
                </div>
              </div>

              {tampilEditKelas && (
                <form className="panel-edit-kelas" onSubmit={handleSimpanEditKelas}>
                  <div className="baris-tambah-siswa">
                    <input
                      type="text"
                      className="input-cari"
                      placeholder="Nama kelas"
                      value={namaKelasEdit}
                      onChange={(e) => setNamaKelasEdit(e.target.value)}
                    />
                    <input
                      type="text"
                      className="input-cari input-nis"
                      placeholder="Tahun ajaran"
                      value={tahunAjaranEdit}
                      onChange={(e) => setTahunAjaranEdit(e.target.value)}
                    />
                    <button type="submit" className="btn-utama btn-kecil-sesi">
                      Simpan kelas
                    </button>
                    {daftarKelas.length > 1 &&
                      (konfirmasiHapusKelas ? (
                        <>
                          <button
                            type="button"
                            className="btn-bahaya-kecil"
                            onClick={handleHapusKelasAktif}
                          >
                            Ya, hapus kelas
                          </button>
                          <button
                            type="button"
                            className="btn-tabel-putih"
                            onClick={() => setKonfirmasiHapusKelas(false)}
                          >
                            Batal
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn-tabel-hapus"
                          onClick={() => setKonfirmasiHapusKelas(true)}
                        >
                          Hapus kelas
                        </button>
                      ))}
                  </div>
                </form>
              )}

              {tampilFormSiswa && (
                <form className="baris-tambah-siswa" onSubmit={handleTambahSiswa}>
                  <input
                    type="text"
                    className="input-cari"
                    placeholder="Nama lengkap siswa"
                    value={namaSiswa}
                    onChange={(e) => setNamaSiswa(e.target.value)}
                  />
                  <input
                    type="text"
                    className="input-cari input-nis"
                    placeholder="NIM / NIS"
                    value={nisSiswa}
                    onChange={(e) => setNisSiswa(e.target.value)}
                  />
                  <select
                    className="select-filter"
                    aria-label="Tim default siswa"
                    value={timDefault}
                    onChange={(e) => setTimDefault(e.target.value)}
                  >
                    {DAFTAR_TIM.map((t) => (
                      <option key={t.id} value={t.id}>
                        Tim {t.id} ({t.nama})
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn-pakai-sesi">
                    Simpan
                  </button>
                </form>
              )}

              <SiswaTable
                daftarSiswa={kelasAktif.siswa}
                onEdit={handleEditSiswa}
                onHapus={handleHapusSiswa}
              />
            </>
          ) : (
            <p className="teks-kosong">Pilih kelas pada panel sebelah kiri.</p>
          )}
        </section>
      </div>
    </div>
  );
}
