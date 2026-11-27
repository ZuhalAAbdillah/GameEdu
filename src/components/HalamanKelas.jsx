import { useState } from 'react';
import ModalQrSiswa from './ModalQrSiswa.jsx';

export default function HalamanKelas({
  daftarKelas,
  onTambahKelas,
  onHapusKelas,
  onTambahSiswa,
  onHapusSiswa,
}) {
  const [idKelasAktif, setIdKelasAktif] = useState(daftarKelas[0]?.id ?? null);
  const [namaKelasBaru, setNamaKelasBaru] = useState('');
  const [waliBaru, setWaliBaru] = useState('');

  const [namaSiswaBaru, setNamaSiswaBaru] = useState('');
  const [nisBaru, setNisBaru] = useState('');
  const [pinBaru, setPinBaru] = useState('');
  const [errorSiswa, setErrorSiswa] = useState('');
  const [cariSiswa, setCariSiswa] = useState('');
  const [siswaQrAktif, setSiswaQrAktif] = useState(null);

  const kelasTerpilih =
    daftarKelas.find((k) => k.id === idKelasAktif) ?? daftarKelas[0] ?? null;

  const siswaTersaring = kelasTerpilih
    ? kelasTerpilih.siswa.filter((s) => {
        const q = cariSiswa.trim().toLowerCase();
        return (
          q === '' ||
          s.nama.toLowerCase().includes(q) ||
          s.nis.toLowerCase().includes(q)
        );
      })
    : [];

  function handleSubmitKelas(e) {
    e.preventDefault();
    const namaBersih = namaKelasBaru.trim();
    if (!namaBersih) return;
    const idBaru = onTambahKelas({
      nama: namaBersih,
      tingkat: 'Prodi Informatika',
      wali: waliBaru.trim() || 'Uli Rizki, M.Kom',
    });
    setIdKelasAktif(idBaru);
    setNamaKelasBaru('');
    setWaliBaru('');
  }

  function handleSubmitSiswa(e) {
    e.preventDefault();
    if (!kelasTerpilih) return;
    const namaBersih = namaSiswaBaru.trim();
    const nisBersih = nisBaru.trim();
    const pinBersih = pinBaru.trim();

    if (!namaBersih || !nisBersih) {
      setErrorSiswa('Nama lengkap dan NIS siswa wajib diisi.');
      return;
    }

    const nisSudahAda = daftarKelas.some((k) =>
      k.siswa.some((s) => String(s.nis).trim() === nisBersih)
    );
    if (nisSudahAda) {
      setErrorSiswa(`NIS ${nisBersih} sudah terdaftar pada siswa lain.`);
      return;
    }

    if (pinBersih !== '' && pinBersih.length < 4) {
      setErrorSiswa('PIN minimal 4 karakter (atau kosongkan agar dibuat otomatis).');
      return;
    }

    setErrorSiswa('');
    onTambahSiswa(kelasTerpilih.id, {
      nama: namaBersih,
      nis: nisBersih,
      pin: pinBersih,
    });
    setNamaSiswaBaru('');
    setNisBaru('');
    setPinBaru('');
  }

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Kelas &amp; siswa</h1>
          <p className="sub-ket">
            Kelola rombongan belajar, akun login (NIS &amp; PIN), dan Kartu QR masing-masing siswa.
          </p>
        </div>
      </div>

      <div className="grid-dua-kolom">
        <section className="kartu-konten">
          <h2 className="judul-bagian">Daftar kelas ({daftarKelas.length})</h2>

          <div className="daftar-kelas-list">
            {daftarKelas.map((k) => {
              const aktif = kelasTerpilih?.id === k.id;
              return (
                <div
                  key={k.id}
                  className={aktif ? 'item-kelas item-kelas-aktif' : 'item-kelas'}
                >
                  <button
                    type="button"
                    className="btn-pilih-kelas"
                    onClick={() => setIdKelasAktif(k.id)}
                  >
                    <span className="kelas-nama">{k.nama}</span>
                    <span className="kelas-meta">
                      {k.siswa.length} siswa · {k.wali}
                    </span>
                  </button>
                  {daftarKelas.length > 1 && (
                    <button
                      type="button"
                      className="btn-hapus-soal"
                      onClick={() => onHapusKelas(k.id)}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <form className="form-inline-blok" onSubmit={handleSubmitKelas}>
            <div className="sub-label-kecil">Tambah kelas baru</div>
            <input
              id="input-nama-kelas"
              name="namaKelas"
              type="text"
              className="input-cari"
              placeholder="Nama kelas (mis. Informatika 2024)"
              value={namaKelasBaru}
              onChange={(e) => setNamaKelasBaru(e.target.value)}
            />
            <input
              id="input-wali-kelas"
              name="waliKelas"
              type="text"
              className="input-cari"
              placeholder="Nama guru wali (opsional)"
              value={waliBaru}
              onChange={(e) => setWaliBaru(e.target.value)}
            />
            <button type="submit" className="btn-utama">
              + Tambah kelas
            </button>
          </form>
        </section>

        <section className="kartu-konten">
          {kelasTerpilih ? (
            <>
              <div className="daftar-soal-header">
                <h2 className="judul-bagian">
                  Siswa · {kelasTerpilih.nama} ({kelasTerpilih.siswa.length})
                </h2>
                <input
                  id="cari-siswa"
                  name="cariSiswa"
                  type="search"
                  className="input-cari input-cari-sedang"
                  placeholder="Cari nama atau NIS..."
                  value={cariSiswa}
                  onChange={(e) => setCariSiswa(e.target.value)}
                />
              </div>

              {errorSiswa !== '' && (
                <div className="alert-error" role="alert">
                  {errorSiswa}
                </div>
              )}

              <form className="baris-tambah-siswa" onSubmit={handleSubmitSiswa}>
                <input
                  id="input-nama-siswa"
                  name="namaSiswa"
                  type="text"
                  className="input-cari"
                  placeholder="Nama lengkap siswa"
                  value={namaSiswaBaru}
                  onChange={(e) => setNamaSiswaBaru(e.target.value)}
                />
                <input
                  id="input-nis-siswa"
                  name="nisSiswa"
                  type="text"
                  className="input-cari input-nis"
                  placeholder="NIS"
                  value={nisBaru}
                  onChange={(e) => setNisBaru(e.target.value)}
                />
                <input
                  id="input-pin-siswa"
                  name="pinSiswa"
                  type="text"
                  className="input-cari input-nis"
                  placeholder="PIN (auto)"
                  value={pinBaru}
                  onChange={(e) => setPinBaru(e.target.value)}
                />
                <button type="submit" className="btn-pakai btn-tanpa-margin">
                  + Tambah
                </button>
              </form>

              {siswaTersaring.length === 0 ? (
                <p className="teks-kosong">Belum ada siswa pada kelas ini.</p>
              ) : (
                <div className="daftar-soal-list">
                  {siswaTersaring.map((siswa) => (
                    <div key={siswa.id} className="baris-soal">
                      <div className="badge-bloom badge-biru">
                        {siswa.nama.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="soal-info">
                        <div className="soal-teks">{siswa.nama}</div>
                        <div className="soal-meta">
                          <span>NIS {siswa.nis}</span>
                          <span aria-hidden="true">·</span>
                          <span>PIN {siswa.pin}</span>
                          <span aria-hidden="true">·</span>
                          <span>{siswa.poin} poin</span>
                          <span aria-hidden="true">·</span>
                          <span>Akurasi {siswa.akurasi}%</span>
                        </div>
                      </div>
                      <div className="soal-aksi">
                        <button
                          type="button"
                          className="btn-edit"
                          onClick={() => setSiswaQrAktif(siswa)}
                        >
                          QR Kartu
                        </button>
                        <button
                          type="button"
                          className="btn-hapus-soal"
                          onClick={() => onHapusSiswa(kelasTerpilih.id, siswa.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="teks-kosong">Pilih salah satu kelas di samping.</p>
          )}
        </section>
      </div>

      <ModalQrSiswa
        siswa={siswaQrAktif}
        namaKelas={kelasTerpilih?.nama ?? ''}
        onTutup={() => setSiswaQrAktif(null)}
      />
    </div>
  );
}
