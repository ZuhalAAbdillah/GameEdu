import { useState } from 'react';
import { DAFTAR_BAB, TEMPLATE_GAME } from '../lib/dataAwal.js';

export default function FormBuatSesi({
  daftarKelas,
  templateAwal = 'speed',
  onSimpanSesi,
  onBatal,
}) {
  const kelasPertama = daftarKelas[0]?.nama ?? 'XI Informatika 1';
  const [kelas, setKelas] = useState(kelasPertama);
  const [bab, setBab] = useState(DAFTAR_BAB[0]);
  const [jumlahSoal, setJumlahSoal] = useState('10');
  const [templateId, setTemplateId] = useState(templateAwal);
  const [mode, setMode] = useState('Latihan');
  const [pesanError, setPesanError] = useState('');

  const templateTerpilih =
    TEMPLATE_GAME.find((g) => g.id === templateId) ?? TEMPLATE_GAME[0];

  const ringkas = `${templateTerpilih.nama} · mode ${mode} · ${jumlahSoal || 0} soal ${bab.split(' · ')[0]} · ${kelas}`;

  function handleSubmit(e) {
    e.preventDefault();
    const angkaSoal = Number(jumlahSoal);
    if (!Number.isInteger(angkaSoal) || angkaSoal < 1 || angkaSoal > 50) {
      setPesanError('Jumlah soal harus antara 1 sampai 50.');
      return;
    }

    onSimpanSesi({
      templateId: templateTerpilih.id,
      templateNama: templateTerpilih.nama,
      kodeTemplate: templateTerpilih.kode,
      kelas,
      bab,
      jumlahSoal: angkaSoal,
      mode,
    });
  }

  return (
    <div className="halaman-form">
      <div className="form-kontainer form-kontainer-sesi">
        <button type="button" className="link-kembali" onClick={onBatal}>
          ← Kembali ke dashboard
        </button>

        <h1 className="form-judul">Buat sesi game</h1>

        <form onSubmit={handleSubmit} className="form-utama" noValidate>
          {pesanError !== '' && (
            <div className="pesan-error" role="alert">
              {pesanError}
            </div>
          )}

          <section className="kartu-form" aria-labelledby="h1s">
            <h2 id="h1s" className="kartu-form-judul">
              1 · Pilih materi
            </h2>
            <div className="grid-identitas">
              <div className="grup-input">
                <label className="label-form" htmlFor="sesi-kelas">
                  Kelas
                </label>
                <select
                  id="sesi-kelas"
                  name="kelas"
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                >
                  {daftarKelas.map((k) => (
                    <option key={k.id} value={k.nama}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="sesi-bab">
                  Bab
                </label>
                <select
                  id="sesi-bab"
                  name="bab"
                  value={bab}
                  onChange={(e) => setBab(e.target.value)}
                >
                  {DAFTAR_BAB.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="sesi-jml">
                  Jumlah soal
                </label>
                <input
                  id="sesi-jml"
                  name="jumlahSoal"
                  type="number"
                  min="1"
                  max="50"
                  value={jumlahSoal}
                  onChange={(e) => setJumlahSoal(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="kartu-form" aria-labelledby="h2s">
            <h2 id="h2s" className="kartu-form-judul">
              2 · Pilih template game
            </h2>
            <div className="grid-identitas">
              {TEMPLATE_GAME.map((g) => {
                const aktif = templateId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    disabled={!g.tersedia}
                    aria-pressed={aktif}
                    className={
                      aktif
                        ? 'kartu-pilih-game kartu-pilih-game-aktif'
                        : 'kartu-pilih-game'
                    }
                    onClick={() => setTemplateId(g.id)}
                  >
                    <span className="pilih-game-kepala">
                      <span className="pilih-game-nama">{g.nama}</span>
                      <span className="pilih-game-tag">{g.tag}</span>
                    </span>
                    <span className="pilih-game-desc">{g.deskripsiLengkap}</span>
                    <span className="pilih-game-bloom">{g.bloomInfo}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="kartu-form" aria-labelledby="h3s">
            <h2 id="h3s" className="kartu-form-judul">
              3 · Mode permainan
            </h2>
            <div className="baris-mode" role="group" aria-label="Mode permainan">
              <button
                type="button"
                aria-pressed={mode === 'Latihan'}
                className={mode === 'Latihan' ? 'btn-mode btn-mode-aktif' : 'btn-mode'}
                onClick={() => setMode('Latihan')}
              >
                Latihan · semua siswa main sampai akhir
              </button>
              <button
                type="button"
                aria-pressed={mode === 'Arena'}
                className={mode === 'Arena' ? 'btn-mode btn-mode-aktif' : 'btn-mode'}
                onClick={() => setMode('Arena')}
              >
                Arena · eliminasi + revival
              </button>
            </div>
          </section>

          <div className="bar-ringkasan-sesi">
            <div className="ringkasan-sesi-teks">
              Siap: <strong>{ringkas}</strong>
            </div>
            <div className="ringkasan-sesi-aksi">
              <button type="button" className="btn-batal-gelap" onClick={onBatal}>
                Batal
              </button>
              <button type="submit" className="btn-smartboard">
                Siapkan sesi di smartboard
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
