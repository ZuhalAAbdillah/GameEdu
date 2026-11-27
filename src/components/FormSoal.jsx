import { useState } from 'react';
import {
  DAFTAR_MAPEL,
  DAFTAR_BAB,
  DAFTAR_TIPE,
  DAFTAR_BLOOM,
  DAFTAR_KESULITAN,
} from '../lib/dataAwal.js';

const OPSI_DEFAULT = [
  { huruf: 'A', teks: '' },
  { huruf: 'B', teks: '' },
  { huruf: 'C', teks: '' },
  { huruf: 'D', teks: '' },
];

const OPSI_BENAR_SALAH = [
  { huruf: 'A', teks: 'Benar' },
  { huruf: 'B', teks: 'Salah' },
];

function buatOpsiAwal(soalAwal) {
  if (soalAwal && soalAwal.opsi && soalAwal.opsi.length > 0) {
    return soalAwal.opsi.map((item) => ({ ...item }));
  }
  return OPSI_DEFAULT.map((item) => ({ ...item }));
}

export default function FormSoal({ soalAwal, onSimpan, onBatal }) {
  const modeEdit = soalAwal !== null;

  const [mapel, setMapel] = useState(soalAwal?.mapel ?? 'Informatika');
  const [bab, setBab] = useState(
    soalAwal?.bab ?? 'Bab 3 · Komponen & State React'
  );
  const [tipe, setTipe] = useState(soalAwal?.tipe ?? 'Pilihan ganda');
  const [bloom, setBloom] = useState(soalAwal?.bloom ?? 'C3');
  const [kesulitan, setKesulitan] = useState(soalAwal?.kesulitan ?? 'Sedang');
  const [durasi, setDurasi] = useState(String(soalAwal?.durasi ?? 30));
  const [teks, setTeks] = useState(soalAwal?.teks ?? '');
  const [opsi, setOpsi] = useState(() => buatOpsiAwal(soalAwal));
  const [kunci, setKunci] = useState(soalAwal?.kunci ?? 'B');
  const [pembahasan, setPembahasan] = useState(soalAwal?.pembahasan ?? '');
  const [pesanError, setPesanError] = useState('');

  function handleGantiTipe(tipeBaru) {
    setTipe(tipeBaru);
    setPesanError('');

    if (tipeBaru === 'Benar/salah') {
      setOpsi(OPSI_BENAR_SALAH.map((item) => ({ ...item })));
      setKunci('A');
    } else if (tipeBaru === 'Pilihan ganda') {
      setOpsi((prev) =>
        prev.length === 4 ? prev : OPSI_DEFAULT.map((item) => ({ ...item }))
      );
      if (!['A', 'B', 'C', 'D'].includes(kunci)) {
        setKunci('A');
      }
    } else {
      setKunci('');
    }
  }

  function handleUbahTeksOpsi(huruf, nilaiBaru) {
    setOpsi((prev) =>
      prev.map((item) =>
        item.huruf === huruf ? { ...item, teks: nilaiBaru } : item
      )
    );
  }

  function handleSubmit(e) {
    e.preventDefault();

    const teksBersih = teks.trim();
    const angkaDurasi = Number(durasi);

    if (!teksBersih) {
      setPesanError('Teks soal tidak boleh kosong.');
      return;
    }
    if (!Number.isInteger(angkaDurasi) || angkaDurasi < 5) {
      setPesanError('Durasi harus berupa bilangan bulat minimal 5 detik.');
      return;
    }

    if (tipe === 'Pilihan ganda') {
      const opsiBersih = opsi.map((item) => ({
        huruf: item.huruf,
        teks: item.teks.trim(),
      }));
      const adaKosong = opsiBersih.some((item) => item.teks === '');
      if (adaKosong) {
        setPesanError('Semua opsi jawaban A sampai D wajib diisi.');
        return;
      }
      onSimpan({
        mapel,
        bab,
        tipe,
        bloom,
        kesulitan,
        durasi: angkaDurasi,
        teks: teksBersih,
        opsi: opsiBersih,
        kunci,
        pembahasan: pembahasan.trim(),
        sudahDireview: soalAwal?.sudahDireview ?? true,
      });
      return;
    }

    if (tipe === 'Benar/salah') {
      onSimpan({
        mapel,
        bab,
        tipe,
        bloom,
        kesulitan,
        durasi: angkaDurasi,
        teks: teksBersih,
        opsi: OPSI_BENAR_SALAH.map((item) => ({ ...item })),
        kunci,
        pembahasan: pembahasan.trim(),
        sudahDireview: soalAwal?.sudahDireview ?? true,
      });
      return;
    }

    const kunciBersih = kunci.trim();
    if (!kunciBersih) {
      setPesanError('Kunci jawaban isian singkat tidak boleh kosong.');
      return;
    }

    onSimpan({
      mapel,
      bab,
      tipe,
      bloom,
      kesulitan,
      durasi: angkaDurasi,
      teks: teksBersih,
      opsi: [],
      kunci: kunciBersih,
      pembahasan: pembahasan.trim(),
      sudahDireview: soalAwal?.sudahDireview ?? true,
    });
  }

  return (
    <div className="halaman-form">
      <div className="form-kontainer">
        <button type="button" className="link-kembali" onClick={onBatal}>
          ← Kembali ke bank soal
        </button>

        <div className="form-kepala">
          <h1 className="form-judul">{modeEdit ? 'Edit soal' : 'Tambah soal'}</h1>
          <button type="button" className="btn-generator-nonaktif" disabled>
            Generator AI · semester depan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-utama" noValidate>
          {pesanError !== '' && (
            <div className="pesan-error" role="alert">
              {pesanError}
            </div>
          )}

          <section className="kartu-form" aria-labelledby="h-meta">
            <h2 id="h-meta" className="kartu-form-judul">
              Identitas soal
            </h2>
            <div className="grid-identitas">
              <div className="grup-input">
                <label className="label-form" htmlFor="mapel">
                  Mapel
                </label>
                <select
                  id="mapel"
                  value={mapel}
                  onChange={(e) => setMapel(e.target.value)}
                >
                  {DAFTAR_MAPEL.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="bab">
                  Bab
                </label>
                <select
                  id="bab"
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
                <label className="label-form" htmlFor="tipe">
                  Tipe soal
                </label>
                <select
                  id="tipe"
                  value={tipe}
                  onChange={(e) => handleGantiTipe(e.target.value)}
                >
                  {DAFTAR_TIPE.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="bloom">
                  Level Bloom
                </label>
                <select
                  id="bloom"
                  value={bloom}
                  onChange={(e) => setBloom(e.target.value)}
                >
                  {DAFTAR_BLOOM.map((b) => (
                    <option key={b.kode} value={b.kode}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="sulit">
                  Kesulitan
                </label>
                <select
                  id="sulit"
                  value={kesulitan}
                  onChange={(e) => setKesulitan(e.target.value)}
                >
                  {DAFTAR_KESULITAN.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="durasi">
                  Durasi (detik)
                </label>
                <input
                  id="durasi"
                  type="number"
                  min="5"
                  value={durasi}
                  onChange={(e) => setDurasi(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="kartu-form" aria-labelledby="h-isi">
            <h2 id="h-isi" className="kartu-form-judul">
              Isi soal
            </h2>

            <div className="grup-input">
              <label className="label-form" htmlFor="stem">
                Teks soal
              </label>
              <textarea
                id="stem"
                rows="3"
                placeholder="Contoh: Metode array JavaScript manakah yang tidak memutasi array asli?"
                value={teks}
                onChange={(e) => setTeks(e.target.value)}
              />
            </div>

            {tipe === 'Isian singkat' ? (
              <div className="grup-input">
                <label className="label-form" htmlFor="kunci-isian">
                  Kunci jawaban singkat
                </label>
                <input
                  id="kunci-isian"
                  type="text"
                  placeholder="Contoh: e.preventDefault()"
                  value={kunci}
                  onChange={(e) => setKunci(e.target.value)}
                />
              </div>
            ) : (
              <fieldset className="fieldset-opsi">
                <legend className="legend-opsi">
                  Opsi jawaban — pilih satu sebagai kunci
                </legend>
                {opsi.map((o) => (
                  <div key={o.huruf} className="baris-opsi">
                    <input
                      type="radio"
                      name="kunci"
                      id={`k-${o.huruf}`}
                      className="radio-kunci"
                      checked={kunci === o.huruf}
                      onChange={() => setKunci(o.huruf)}
                    />
                    <label htmlFor={`k-${o.huruf}`} className="badge-opsi">
                      {o.huruf}
                    </label>
                    <label htmlFor={`t-${o.huruf}`} className="sr-only">
                      Teks opsi {o.huruf}
                    </label>
                    <input
                      id={`t-${o.huruf}`}
                      name={`opsi_${o.huruf}`}
                      type="text"
                      placeholder={`Masukkan jawaban opsi ${o.huruf}`}
                      value={o.teks}
                      readOnly={tipe === 'Benar/salah'}
                      onChange={(e) => handleUbahTeksOpsi(o.huruf, e.target.value)}
                    />
                  </div>
                ))}
              </fieldset>
            )}

            <div className="grup-input">
              <label className="label-form" htmlFor="bahas">
                Pembahasan (tampil setelah jawaban dibuka)
              </label>
              <textarea
                id="bahas"
                rows="2"
                placeholder="Contoh: filter() mengembalikan array salinan baru tanpa mengubah array asal."
                value={pembahasan}
                onChange={(e) => setPembahasan(e.target.value)}
              />
            </div>
          </section>

          <div className="form-aksi">
            <button type="button" className="btn-batal" onClick={onBatal}>
              Batal
            </button>
            <button type="submit" className="btn-simpan">
              {modeEdit ? 'Simpan perubahan' : 'Simpan soal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
