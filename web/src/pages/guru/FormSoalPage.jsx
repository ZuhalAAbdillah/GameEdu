import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import OpsiInput from '../../components/guru/OpsiInput.jsx';
import {
  ambilDaftarKuis,
  ambilSoalById,
  simpanSoal,
  ubahSoal,
} from '../../services/api.js';
import {
  DAFTAR_BLOOM,
  DAFTAR_TIPE_SOAL,
  DAFTAR_KESULITAN,
} from '../../theme/tokens.js';

const OPSI_PG_AWAL = [
  { huruf: 'A', teks: '', isKunci: false },
  { huruf: 'B', teks: '', isKunci: true },
  { huruf: 'C', teks: '', isKunci: false },
  { huruf: 'D', teks: '', isKunci: false },
];

const OPSI_BS_AWAL = [
  { huruf: 'A', teks: 'Benar', isKunci: true },
  { huruf: 'B', teks: 'Salah', isKunci: false },
];

export default function FormSoalPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const modeEdit = Boolean(id);

  const [daftarKuis, setDaftarKuis] = useState([]);
  const [kuisId, setKuisId] = useState(searchParams.get('kuisId') || '1');
  const [tipe, setTipe] = useState('pilihan_ganda');
  const [bloom, setBloom] = useState('C2');
  const [kesulitan, setKesulitan] = useState('sedang');
  const [durasiDetik, setDurasiDetik] = useState(30);
  const [teks, setTeks] = useState('');
  const [opsi, setOpsi] = useState(OPSI_PG_AWAL);
  const [kunciIsian, setKunciIsian] = useState('');
  const [pembahasan, setPembahasan] = useState('');
  const [error, setError] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    let aktif = true;
    ambilDaftarKuis()
      .then((kuis) => {
        if (!aktif) return;
        const daftar = Array.isArray(kuis) ? kuis : [];
        setDaftarKuis(daftar);
        if (!modeEdit && !searchParams.get('kuisId') && daftar[0]) {
          setKuisId(String(daftar[0].id));
        }
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat daftar kuis.');
      });

    if (modeEdit) {
      ambilSoalById(id)
        .then((soal) => {
          if (!aktif) return;
          if (!soal) {
            setError('Soal tidak ditemukan.');
            return;
          }
          setKuisId(String(soal.kuisId));
          setTipe(soal.tipe);
          setBloom(soal.bloom);
          setKesulitan(soal.kesulitan);
          setDurasiDetik(soal.durasiDetik);
          setTeks(soal.teks);
          setPembahasan(soal.pembahasan ?? '');
          setKunciIsian(soal.kunciIsian ?? '');
          if (soal.opsi && soal.opsi.length > 0) {
            setOpsi(soal.opsi);
          }
        })
        .catch((err) => {
          if (aktif) setError(err.message || 'Gagal memuat detail soal.');
        });
    }

    return () => {
      aktif = false;
    };
  }, [id, modeEdit, searchParams]);

  function handleGantiTipe(tipeBaru) {
    setTipe(tipeBaru);
    if (tipeBaru === 'pilihan_ganda') setOpsi(OPSI_PG_AWAL);
    else if (tipeBaru === 'benar_salah') setOpsi(OPSI_BS_AWAL);
    else setOpsi([]);
  }

  function handleUbahTeksOpsi(huruf, nilai) {
    setOpsi((prev) =>
      prev.map((o) => (o.huruf === huruf ? { ...o, teks: nilai } : o))
    );
  }

  function handlePilihKunci(huruf) {
    setOpsi((prev) =>
      prev.map((o) => ({ ...o, isKunci: o.huruf === huruf }))
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!teks.trim()) {
      setError('Teks pertanyaan wajib diisi.');
      return;
    }

    if (tipe === 'isian') {
      if (!kunciIsian.trim()) {
        setError('Kunci jawaban isian wajib diisi.');
        return;
      }
    } else {
      if (!opsi.every((o) => o.teks.trim() !== '')) {
        setError('Semua teks pilihan jawaban wajib diisi.');
        return;
      }
      if (opsi.filter((o) => o.isKunci).length !== 1) {
        setError('Harus ada tepat satu kunci jawaban.');
        return;
      }
    }

    setError('');
    setMenyimpan(true);
    const payload = {
      kuisId: Number(kuisId),
      tipe,
      teks: teks.trim(),
      bloom,
      kesulitan,
      durasiDetik: Number(durasiDetik) || 30,
      pembahasan: pembahasan.trim(),
      opsi: tipe === 'isian' ? [] : opsi,
      kunciIsian: tipe === 'isian' ? kunciIsian.trim() : '',
    };

    try {
      if (modeEdit) await ubahSoal(id, payload);
      else await simpanSoal(payload);
      navigate(`/guru/bank-soal?kuisId=${payload.kuisId}`);
    } catch (err) {
      setError(err.message || 'Gagal menyimpan soal.');
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <div className="halaman-form-mandiri">
      <div className="form-mandiri-wadah">
        <div>
          <Link to="/guru/bank-soal" className="btn-link-tambah btn-link-polos" style={{ paddingLeft: 0 }}>
            ← Kembali ke bank soal
          </Link>
          <div className="sub-header" style={{ marginTop: 6 }}>
            <h1 className="sub-judul">
              {modeEdit ? 'Edit soal' : 'Tambah soal'}
            </h1>
            <button type="button" disabled className="btn-ai-nonaktif">
              Generator AI · semester depan
            </button>
          </div>
        </div>

        <form className="halaman-sub" onSubmit={handleSubmit} noValidate>
          {error !== '' && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <section className="kartu-konten">
            <h2 className="judul-bagian">Identitas soal</h2>
            <div className="grid-tiga-form">
              <div className="grup-input">
                <label className="label-form" htmlFor="soal-mapel">
                  Mapel
                </label>
                <input
                  id="soal-mapel"
                  type="text"
                  readOnly
                  className="input-cari"
                  value="Informatika"
                />
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="soal-kuis">
                  Kuis / Bab
                </label>
                <select
                  id="soal-kuis"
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
                <label className="label-form" htmlFor="soal-tipe">
                  Tipe soal
                </label>
                <select
                  id="soal-tipe"
                  className="select-filter"
                  value={tipe}
                  onChange={(e) => handleGantiTipe(e.target.value)}
                >
                  {DAFTAR_TIPE_SOAL.map((t) => (
                    <option key={t.nilai} value={t.nilai}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="soal-bloom">
                  Level Bloom
                </label>
                <select
                  id="soal-bloom"
                  className="select-filter"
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
                <label className="label-form" htmlFor="soal-kesulitan">
                  Kesulitan
                </label>
                <select
                  id="soal-kesulitan"
                  className="select-filter"
                  value={kesulitan}
                  onChange={(e) => setKesulitan(e.target.value)}
                >
                  {DAFTAR_KESULITAN.map((k) => (
                    <option key={k.nilai} value={k.nilai}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grup-input">
                <label className="label-form" htmlFor="soal-durasi">
                  Durasi (detik)
                </label>
                <input
                  id="soal-durasi"
                  type="number"
                  min={10}
                  max={180}
                  className="input-cari"
                  value={durasiDetik}
                  onChange={(e) => setDurasiDetik(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="kartu-konten form-pengaturan">
            <h2 className="judul-bagian">Isi soal</h2>

            <div className="grup-input">
              <label className="label-form" htmlFor="soal-teks">
                Teks soal
              </label>
              <textarea
                id="soal-teks"
                rows={3}
                className="input-area"
                placeholder="Tulis pertanyaan Informatika secara jelas…"
                value={teks}
                onChange={(e) => setTeks(e.target.value)}
              />
            </div>

            {tipe === 'isian' ? (
              <div className="grup-input">
                <label className="label-form" htmlFor="soal-kunci-isian">
                  Kunci jawaban singkat
                </label>
                <input
                  id="soal-kunci-isian"
                  type="text"
                  className="input-cari"
                  placeholder="Mis. e.preventDefault()"
                  value={kunciIsian}
                  onChange={(e) => setKunciIsian(e.target.value)}
                />
              </div>
            ) : (
              <div className="grup-input">
                <span className="label-form">
                  Opsi jawaban — pilih satu sebagai kunci
                </span>
                <OpsiInput
                  opsi={opsi}
                  hanyaBacaTeks={tipe === 'benar_salah'}
                  onUbahTeks={handleUbahTeksOpsi}
                  onPilihKunci={handlePilihKunci}
                />
              </div>
            )}

            <div className="grup-input">
              <label className="label-form" htmlFor="soal-bahas">
                Pembahasan (tampil setelah jawaban dibuka)
              </label>
              <textarea
                id="soal-bahas"
                rows={2}
                className="input-area"
                placeholder="Jelaskan alasan jawaban benar secara singkat…"
                value={pembahasan}
                onChange={(e) => setPembahasan(e.target.value)}
              />
            </div>
          </section>

          <div className="pratinjau-aksi">
            <button
              type="button"
              className="btn-lihat"
              style={{ padding: '12px 20px', fontSize: 14 }}
              onClick={() => navigate(`/guru/bank-soal?kuisId=${kuisId}`)}
            >
              Batal
            </button>
            <button type="submit" className="btn-simpan-indigo" disabled={menyimpan}>
              {menyimpan
                ? 'Menyimpan…'
                : modeEdit
                  ? 'Simpan perubahan'
                  : 'Simpan soal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
