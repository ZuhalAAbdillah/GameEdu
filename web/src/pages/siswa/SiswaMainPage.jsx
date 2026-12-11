import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  ambilCacheRoomSiswa,
  ambilPeringkatSiswa,
  gabungSesiSiswa,
} from '../../services/api.js';
import { WARNA_OPSI } from '../../theme/tokens.js';

export default function SiswaMainPage() {
  const navigate = useNavigate();
  const { kodeRoom } = useParams();
  const location = useLocation();
  const { profilSiswa } = useOutletContext();

  const cacheAwal = ambilCacheRoomSiswa();
  const cocokCacheAwal =
    cacheAwal &&
    String(cacheAwal.sesi?.kode_room).replace(/\D/g, '') ===
      String(kodeRoom).replace(/\D/g, '');

  const [dataRoom, setDataRoom] = useState(cocokCacheAwal ? cacheAwal : null);
  const [memuat, setMemuat] = useState(!cocokCacheAwal);
  const [error, setError] = useState('');

  const [indeks, setIndeks] = useState(0);
  const [detikTerpakai, setDetikTerpakai] = useState(0);
  const [totalPoin, setTotalPoin] = useState(0);
  const [peringkatSaatIni, setPeringkatSaatIni] = useState('-');
  const [hasilSoal, setHasilSoal] = useState(null);
  const [isianTeks, setIsianTeks] = useState('');

  useEffect(() => {
    let aktif = true;
    ambilPeringkatSiswa()
      .then((res) => {
        if (!aktif) return;
        const idx = (res?.siswa ?? []).findIndex((s) => s.id === profilSiswa?.id);
        if (idx >= 0) setPeringkatSaatIni(`#${idx + 1}`);
      })
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, [profilSiswa?.id]);

  useEffect(() => {
    if (cocokCacheAwal) return;
    let aktif = true;
    gabungSesiSiswa(kodeRoom)
      .then((res) => {
        if (aktif) setDataRoom(res);
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat soal sesi.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [kodeRoom, cocokCacheAwal]);

  const daftarSoal = dataRoom?.soal ?? [];
  const soalAktif = daftarSoal[indeks];
  const durasiAwal = Number(soalAktif?.durasiDetik) || 30;
  const sisaDetik = Math.max(0, durasiAwal - detikTerpakai);
  const namaTampil =
    location.state?.panggilan ||
    String(profilSiswa?.nama || 'Siswa').split(' ')[0];

  useEffect(() => {
    if (memuat || !soalAktif || hasilSoal || sisaDetik <= 0) return;
    const id = window.setInterval(() => {
      setDetikTerpakai((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [memuat, soalAktif, hasilSoal, sisaDetik]);

  if (memuat) {
    return (
      <div className="m-live-wrap">
        <p className="m-live-hint">Menyiapkan arena Speed Clash…</p>
      </div>
    );
  }

  if (error || !soalAktif) {
    return (
      <div className="m-live-wrap">
        <div className="dolan-alert-error">
          {error || 'Soal untuk sesi ini belum tersedia.'}
        </div>
        <Link to="/siswa/beranda" className="btn-sb-outline btn-link-polos">
          ← Kembali ke Beranda
        </Link>
      </div>
    );
  }

  function pilihJawabanOpsi(opsi) {
    const benar = Boolean(opsi.isKunci);
    const waktuJawab = Math.max(1, detikTerpakai);
    const bonusCepat = Math.round((sisaDetik / durasiAwal) * 50);
    const tambahPoin = benar ? 100 + bonusCepat : 0;
    const poinBaru = totalPoin + tambahPoin;
    setTotalPoin(poinBaru);
    setHasilSoal({
      benar,
      tambahPoin,
      waktuJawab,
      pembahasan:
        soalAktif.pembahasan ||
        'Perhatikan konsep kunci pada materi Informatika ini.',
    });
  }

  function kirimJawabanIsian(e) {
    e.preventDefault();
    const kunci = (soalAktif.opsi ?? []).find((o) => o.isKunci)?.teks || soalAktif.kunciIsian || '';
    const benar =
      isianTeks.trim().toLowerCase() === String(kunci).trim().toLowerCase();
    const waktuJawab = Math.max(1, detikTerpakai);
    const tambahPoin = benar ? 120 : 0;
    setTotalPoin((prev) => prev + tambahPoin);
    setHasilSoal({
      benar,
      tambahPoin,
      waktuJawab,
      pembahasan: soalAktif.pembahasan || `Jawaban benar: ${kunci}`,
    });
  }

  function lanjutSoalBerikut() {
    if (indeks + 1 >= daftarSoal.length) {
      navigate('/siswa/peringkat');
      return;
    }
    setIndeks((prev) => prev + 1);
    setDetikTerpakai(0);
    setHasilSoal(null);
    setIsianTeks('');
  }

  // Layar 17: Hasil per soal
  if (hasilSoal) {
    return (
      <div className="m-live-wrap">
        <div className="m-live-meta">
          <span>
            Soal {indeks + 1} / {daftarSoal.length}
          </span>
          <Link to="/siswa/beranda" className="m-btn-kembali-gelap">
            Keluar
          </Link>
        </div>

        <section
          className={
            hasilSoal.benar
              ? 'm-hasil-banner m-hasil-benar'
              : 'm-hasil-banner m-hasil-salah'
          }
        >
          <svg
            aria-hidden="true"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {hasilSoal.benar ? (
              <path d="M20 6L9 17l-5-5" />
            ) : (
              <path d="M18 6L6 18M6 6l12 12" />
            )}
          </svg>
          <h1 className="m-hasil-judul">
            {hasilSoal.benar ? 'Benar!' : 'Belum tepat'}
          </h1>
          <div className="m-hasil-sub">
            {hasilSoal.benar
              ? `+${hasilSoal.tambahPoin} poin · menjawab dalam ${hasilSoal.waktuJawab} detik`
              : `Dijawab dalam ${hasilSoal.waktuJawab} detik · tetap semangat!`}
          </div>
        </section>

        <div className="m-hasil-stat-grid">
          <div className="m-hasil-stat-box">
            <div className="m-hasil-stat-label">Peringkat</div>
            <div className="m-hasil-stat-angka">{peringkatSaatIni}</div>
          </div>
          <div className="m-hasil-stat-box">
            <div className="m-hasil-stat-label">Total poin</div>
            <div className="m-hasil-stat-angka m-hasil-stat-amber">
              {totalPoin}
            </div>
          </div>
        </div>

        <div className="m-hasil-bahas">
          <span className="m-hasil-stat-label">Pembahasan</span>
          <span>{hasilSoal.pembahasan}</span>
        </div>

        <div className="dolan-spacer" />

        <p className="m-live-hint">
          Soal berikutnya muncul saat guru melanjutkan di smartboard.
        </p>

        <button
          type="button"
          className="btn-sb-outline btn-sb-penuh"
          onClick={lanjutSoalBerikut}
        >
          {indeks + 1 >= daftarSoal.length
            ? 'Lihat Peringkat Kelas'
            : 'Lanjut ke soal berikutnya'}
        </button>
      </div>
    );
  }

  // Layar 16: Menjawab soal Speed Clash
  const persenWaktu = Math.round((sisaDetik / durasiAwal) * 100);

  return (
    <div className="m-live-wrap">
      <div className="m-live-meta">
        <span>
          Soal {indeks + 1} / {daftarSoal.length}
        </span>
        <span>
          {namaTampil} · <strong>{totalPoin} poin</strong>
        </span>
      </div>

      <div className="dolan-timer-track" style={{ margin: 0 }}>
        <div className="dolan-timer-fill" style={{ width: `${persenWaktu}%` }} />
      </div>

      <section className="m-live-soal-card">
        <p className="m-live-soal-teks">{soalAktif.teks}</p>
        <div className="m-live-soal-sub">
          Lihat juga di smartboard · sisa {sisaDetik} detik
        </div>
      </section>

      {soalAktif.tipe === 'isian' ? (
        <form
          onSubmit={kirimJawabanIsian}
          style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}
        >
          <input
            type="text"
            className="login-input"
            placeholder="Ketik jawaban singkatmu…"
            value={isianTeks}
            onChange={(e) => setIsianTeks(e.target.value)}
          />
          <button type="submit" className="btn-login-masuk">
            Kirim jawaban
          </button>
        </form>
      ) : (
        <div className="m-live-opsi-grid">
          {(soalAktif.opsi ?? []).map((o) => (
            <button
              key={o.id ?? o.huruf}
              type="button"
              className={`m-live-opsi-btn ${WARNA_OPSI[o.huruf] ?? 'dolan-btn-a'}`}
              onClick={() => pilihJawabanOpsi(o)}
            >
              <span className="m-live-opsi-huruf">{o.huruf}</span>
              <span className="m-live-opsi-teks">{o.teks}</span>
            </button>
          ))}
        </div>
      )}

      <p className="m-live-hint">
        Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
      </p>
    </div>
  );
}
