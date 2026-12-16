import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  jawabLatihanSiswa,
  mulaiLatihanSiswa,
} from '../../services/api.js';

const PILIHAN_YAKIN = [
  { id: 'ragu', label: 'Ragu' },
  { id: 'cukup', label: 'Cukup yakin' },
  { id: 'yakin', label: 'Yakin' },
];

const janjiMulaiAktif = new Map();

function mulaiSekali(kuisId) {
  const kunci = String(kuisId);
  if (!janjiMulaiAktif.has(kunci)) {
    const p = mulaiLatihanSiswa(kuisId).finally(() => {
      window.setTimeout(() => janjiMulaiAktif.delete(kunci), 1500);
    });
    janjiMulaiAktif.set(kunci, p);
  }
  return janjiMulaiAktif.get(kunci);
}

export default function SiswaLatihanSoalPage() {
  const navigate = useNavigate();
  const { kuisId } = useParams();

  const [percobaanId, setPercobaanId] = useState(null);
  const [kuisJudul, setKuisJudul] = useState('Latihan Informatika');
  const [daftarSoal, setDaftarSoal] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  const [indeks, setIndeks] = useState(0);
  const [opsiTerpilih, setOpsiTerpilih] = useState(null);
  const [isianTeks, setIsianTeks] = useState('');
  const [yakin, setYakin] = useState('cukup');
  const [statusSegmen, setStatusSegmen] = useState({});
  const [tampilPetunjuk, setTampilPetunjuk] = useState(false);
  const [umpanBalik, setUmpanBalik] = useState(null);
  const [mengirim, setMengirim] = useState(false);

  const mulaiSoalMs = useRef(0);

  useEffect(() => {
    let aktif = true;
    mulaiSekali(kuisId)
      .then((res) => {
        if (!aktif) return;
        setPercobaanId(res.percobaanId);
        setKuisJudul(res.kuisJudul || 'Latihan Informatika');
        setDaftarSoal(Array.isArray(res.soal) ? res.soal : []);
        mulaiSoalMs.current = Date.now();
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memulai latihan.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [kuisId]);

  const soalAktif = daftarSoal[indeks];

  if (memuat) {
    return (
      <div className="m-body">
        <p className="m-page-sub">Menyiapkan soal latihan…</p>
      </div>
    );
  }

  if (error || !soalAktif) {
    return (
      <div className="m-body">
        <div className="alert-error">
          {error || 'Kuis ini belum memiliki butir soal.'}
        </div>
        <Link to="/siswa/latihan" className="m-btn-petunjuk btn-link-polos">
          ← Kembali ke daftar latihan
        </Link>
      </div>
    );
  }

  const siapPeriksa =
    soalAktif.tipe === 'isian'
      ? isianTeks.trim() !== ''
      : opsiTerpilih !== null;

  async function handlePeriksa() {
    if (!siapPeriksa || !percobaanId || mengirim) return;
    setMengirim(true);
    setError('');
    try {
      const waktuMs = Math.max(1000, Date.now() - mulaiSoalMs.current);
      const res = await jawabLatihanSiswa(percobaanId, {
        soalId: soalAktif.id,
        opsiId: soalAktif.tipe === 'isian' ? null : opsiTerpilih,
        isian: soalAktif.tipe === 'isian' ? isianTeks.trim() : null,
        waktuMs,
        yakin,
      });
      setUmpanBalik(res);
      setStatusSegmen((prev) => ({
        ...prev,
        [indeks]: res.benar ? 'benar' : 'salah',
      }));
    } catch (err) {
      setError(err.message || 'Gagal memeriksa jawaban.');
    } finally {
      setMengirim(false);
    }
  }

  function handleLanjut() {
    if (indeks + 1 >= daftarSoal.length) {
      navigate(`/siswa/latihan/hasil/${percobaanId}`, { replace: true });
      return;
    }
    setIndeks((prev) => prev + 1);
    setOpsiTerpilih(null);
    setIsianTeks('');
    setYakin('cukup');
    setTampilPetunjuk(false);
    setUmpanBalik(null);
    mulaiSoalMs.current = Date.now();
  }

  return (
    <div className="m-body">
      <header className="m-header-bar">
        <div className="m-sapa-kiri">
          <Link
            to="/siswa/latihan"
            className="m-btn-bulat-putih"
            aria-label="Kembali ke daftar latihan"
          >
            ‹
          </Link>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{kuisJudul}</div>
            <div className="m-sapa-sub">
              Soal {indeks + 1} dari {daftarSoal.length} · level {soalAktif.bloom}
            </div>
          </div>
        </div>
      </header>

      <div className="m-segmen-bar" aria-label="Progres soal">
        {daftarSoal.map((s, idx) => {
          const st = statusSegmen[idx];
          const cls =
            st === 'benar'
              ? 'm-segmen m-segmen-benar'
              : st === 'salah'
                ? 'm-segmen m-segmen-salah'
                : idx === indeks
                  ? 'm-segmen m-segmen-aktif'
                  : 'm-segmen';
          return <span key={s.id} className={cls} />;
        })}
      </div>

      {error !== '' && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="m-lat-soal-kartu">{soalAktif.teks}</section>

      {soalAktif.tipe === 'isian' ? (
        <div className="m-kartu-putih">
          <label className="m-yakin-label" htmlFor="lat-isian">
            Ketik jawaban singkatmu
          </label>
          <input
            id="lat-isian"
            type="text"
            className="input-putih"
            disabled={Boolean(umpanBalik)}
            placeholder="Tulis jawaban di sini…"
            value={isianTeks}
            onChange={(e) => setIsianTeks(e.target.value)}
          />
        </div>
      ) : (
        <div className="m-lat-opsi-list">
          {(soalAktif.opsi ?? []).map((o) => {
            const dipilih = opsiTerpilih === o.id;
            let cls = 'm-lat-opsi-btn';
            if (umpanBalik && dipilih) {
              cls += umpanBalik.benar ? ' m-lat-opsi-benar' : ' m-lat-opsi-salah';
            } else if (dipilih) {
              cls += ' m-lat-opsi-pilih';
            }
            return (
              <button
                key={o.id}
                type="button"
                disabled={Boolean(umpanBalik)}
                className={cls}
                onClick={() => setOpsiTerpilih(o.id)}
              >
                <span className="m-lat-huruf">{o.huruf}</span>
                <span>{o.teks}</span>
              </button>
            );
          })}
        </div>
      )}

      {!umpanBalik && (
        <div className="m-yakin-wrap">
          <span className="m-yakin-label">Seberapa yakin dengan jawabanmu?</span>
          <div className="m-yakin-grid">
            {PILIHAN_YAKIN.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  yakin === item.id ? 'm-yakin-btn m-yakin-aktif' : 'm-yakin-btn'
                }
                onClick={() => setYakin(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {tampilPetunjuk && !umpanBalik && (
        <div className="m-miskonsepsi-box">
          <strong>Petunjuk ({soalAktif.bloom} · {soalAktif.kesulitan}):</strong>{' '}
          Baca kata kunci pada pertanyaan lalu bandingkan setiap opsi berdasarkan konsep inti Informatika.
        </div>
      )}

      {umpanBalik && (
        <div
          className={
            umpanBalik.benar
              ? 'm-lat-feedback m-lat-feedback-ok'
              : 'm-lat-feedback m-lat-feedback-no'
          }
        >
          <strong>
            {umpanBalik.benar
              ? 'Jawaban tepat!'
              : `Belum tepat · Kunci: ${umpanBalik.kunci}`}
          </strong>
          {umpanBalik.pembahasan && (
            <div style={{ marginTop: 4 }}>{umpanBalik.pembahasan}</div>
          )}
        </div>
      )}

      <div className="m-lat-footer">
        {!umpanBalik ? (
          <>
            <button
              type="button"
              className="m-btn-petunjuk"
              onClick={() => setTampilPetunjuk((prev) => !prev)}
            >
              Petunjuk
            </button>
            <button
              type="button"
              className="m-btn-biru-penuh"
              disabled={!siapPeriksa || mengirim}
              onClick={handlePeriksa}
            >
              {mengirim ? 'Memeriksa…' : 'Periksa jawaban'}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="m-btn-biru-penuh"
            onClick={handleLanjut}
          >
            {indeks + 1 >= daftarSoal.length
              ? 'Lihat hasil latihan'
              : 'Soal berikutnya →'}
          </button>
        )}
      </div>
    </div>
  );
}
