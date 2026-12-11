import { useState } from 'react';
import { DAFTAR_TIM, TIM } from '../../theme/tokens.js';

export default function SiswaTable({ daftarSiswa, onEdit, onHapus }) {
  const [idEdit, setIdEdit] = useState(null);
  const [namaEdit, setNamaEdit] = useState('');
  const [nisEdit, setNisEdit] = useState('');
  const [timEdit, setTimEdit] = useState('A');
  const [menyimpan, setMenyimpan] = useState(false);
  const [idKonfirmasiHapus, setIdKonfirmasiHapus] = useState(null);

  if (daftarSiswa.length === 0) {
    return <p className="teks-kosong">Belum ada siswa pada kelas ini.</p>;
  }

  function mulaiEdit(siswa) {
    setIdKonfirmasiHapus(null);
    setIdEdit(siswa.id);
    setNamaEdit(siswa.nama);
    setNisEdit(siswa.nis);
    setTimEdit(siswa.timDefault || 'A');
  }

  async function simpanEdit(id) {
    if (!namaEdit.trim() || !nisEdit.trim()) return;
    setMenyimpan(true);
    try {
      await onEdit(id, {
        nama: namaEdit.trim(),
        nis: nisEdit.trim(),
        timDefault: timEdit,
      });
      setIdEdit(null);
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <div className="tabel-bungkus">
      <table className="tabel-desain">
        <thead>
          <tr>
            <th style={{ width: 48 }}>No</th>
            <th>Nama</th>
            <th>NIM / NIS</th>
            <th>Tim default</th>
            <th>Akun</th>
            <th style={{ width: 160 }} aria-label="Aksi" />
          </tr>
        </thead>
        <tbody>
          {daftarSiswa.map((siswa, idx) => {
            const tim = TIM[siswa.timDefault] ?? TIM.A;
            const sudahLogin =
              siswa.loginTerakhir && siswa.loginTerakhir !== 'Belum masuk';
            const sedangEdit = idEdit === siswa.id;
            const sedangKonfirmasi = idKonfirmasiHapus === siswa.id;

            if (sedangEdit) {
              return (
                <tr key={siswa.id} className="baris-soal-terbuka">
                  <td className="kolom-nomor">{idx + 1}</td>
                  <td>
                    <input
                      type="text"
                      className="input-cari"
                      aria-label="Nama siswa"
                      value={namaEdit}
                      onChange={(e) => setNamaEdit(e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="input-cari"
                      aria-label="NIM atau NIS"
                      style={{ maxWidth: 140 }}
                      value={nisEdit}
                      onChange={(e) => setNisEdit(e.target.value)}
                    />
                  </td>
                  <td>
                    <select
                      className="select-filter"
                      aria-label="Tim default"
                      value={timEdit}
                      onChange={(e) => setTimEdit(e.target.value)}
                    >
                      {DAFTAR_TIM.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nama}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span
                      className={
                        sudahLogin ? 'status-akun-aktif' : 'status-akun-belum'
                      }
                    >
                      {sudahLogin ? 'Aktif' : 'Belum login'}
                    </span>
                  </td>
                  <td>
                    <div className="tabel-aksi-baris">
                      <button
                        type="button"
                        className="btn-aksi-lembut"
                        disabled={menyimpan}
                        onClick={() => simpanEdit(siswa.id)}
                      >
                        {menyimpan ? '…' : 'Simpan'}
                      </button>
                      <button
                        type="button"
                        className="btn-tabel-putih"
                        onClick={() => setIdEdit(null)}
                      >
                        Batal
                      </button>
                    </div>
                  </td>
                </tr>
              );
            }

            return (
              <tr key={siswa.id}>
                <td className="kolom-nomor">{idx + 1}</td>
                <td className="sesi-nama-tebal">{siswa.nama}</td>
                <td className="kolom-sekunder">{siswa.nis}</td>
                <td>
                  <span
                    className="pill-tim"
                    style={{ background: tim.bg, color: tim.fg }}
                  >
                    {tim.nama}
                  </span>
                </td>
                <td>
                  <span
                    className={
                      sudahLogin ? 'status-akun-aktif' : 'status-akun-belum'
                    }
                  >
                    {sudahLogin ? 'Aktif' : 'Belum login'}
                  </span>
                </td>
                <td>
                  {sedangKonfirmasi ? (
                    <div className="tabel-aksi-baris">
                      <button
                        type="button"
                        className="btn-bahaya-kecil"
                        onClick={() => {
                          setIdKonfirmasiHapus(null);
                          onHapus(siswa.id);
                        }}
                      >
                        Ya, hapus
                      </button>
                      <button
                        type="button"
                        className="btn-tabel-putih"
                        onClick={() => setIdKonfirmasiHapus(null)}
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="tabel-aksi-baris">
                      <button
                        type="button"
                        className="btn-tabel-putih"
                        onClick={() => mulaiEdit(siswa)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-tabel-hapus"
                        onClick={() => setIdKonfirmasiHapus(siswa.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
