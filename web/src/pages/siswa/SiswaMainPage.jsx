import { useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from 'react-router-dom';
import {
  ambilCacheRoomSiswa,
  ambilStateSesiSiswa,
  gabungSesiSiswa,
  jawabSesiSiswa,
  simpanCacheRoomSiswa,
} from '../../services/api.js';
import { hubungkanRoomRealtime } from '../../services/socket.js';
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

  const [sesiId, setSesiId] = useState(
    cocokCacheAwal ? cacheAwal.sesi?.id ?? null : null
  );
  const [live, setLive] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  const [hasilLokal, setHasilLokal] = useState(null); // { soalId, benar, tambahPoin, waktuJawab, revived, tereliminasi, kunci, pembahasan }
  const [mengirim, setMengirim] = useState(false);
  const [isianTeks, setIsianTeks] = useState('');

  // Pastikan siswa terdaftar di sesi
  useEffect(() => {
    if (sesiId) return;
    let aktif = true;
    gabungSesiSiswa(kodeRoom)
      .then((res) => {
        if (!aktif) return;
        setSesiId(res.sesi.id);
        simpanCacheRoomSiswa(res);
      })
      .catch((err) => {
        if (aktif) {
          setError(err.message || 'Gagal bergabung ke sesi Speed Clash.');
          setMemuat(false);
        }
      });
    return () => {
      aktif = false;
    };
  }, [kodeRoom, sesiId]);

  // Sinkronisasi realtime via Socket.io + fallback polling status live dari server
  useEffect(() => {
    if (!sesiId) return;
    let aktif = true;
    const sinkron = () => {
      ambilStateSesiSiswa(sesiId)
        .then((res) => {
          if (!aktif) return;
          setLive(res);
          if (res?.state?.fase === 'menunggu') {
            setHasilLokal(null);
            setIsianTeks('');
          }
          setMemuat(false);
          setError('');
        })
        .catch((err) => {
          if (aktif) {
            setError(err.message || 'Gagal menyinkronkan status permainan.');
            setMemuat(false);
          }
        });
    };
    sinkron();
    const tutupSocket = hubungkanRoomRealtime(kodeRoom, 'siswa', sinkron);
    const idPoll = window.setInterval(sinkron, 1000);
    return () => {
      aktif = false;
      tutupSocket();
      window.clearInterval(idPoll);
    };
  }, [sesiId, kodeRoom]);

  const namaTampil =
    location.state?.panggilan ||
    String(profilSiswa?.nama || 'Siswa').split(' ')[0];

  if (memuat) {
    return (
      <div className="m-live-wrap">
        <p className="m-live-hint">Menyambungkan ke arena Speed Clash…</p>
      </div>
    );
  }

  if (!live || !live.state) {
    return (
      <div className="m-live-wrap">
        <div className="dolan-alert-error">
          {error || 'Sesi tidak ditemukan atau sudah tidak aktif.'}
        </div>
        <Link to="/siswa/beranda" className="btn-sb-outline btn-link-polos">
          ← Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const { state, soalAktif, jawabanSaya, kunciTerbukaDetail, poinSesi, peringkat, tereliminasi, peringkatTop5 } = live;

  // Fase Lobby: menunggu guru memulai permainan dari Smartboard
  if (state.fase === 'menunggu') {
    return (
      <div className="m-live-wrap">
        <div className="m-live-meta">
          <span>Lobby · Room {kodeRoom}</span>
          <Link to="/siswa/beranda" className="m-btn-kembali-gelap">
            Keluar
          </Link>
        </div>

        <section className="m-live-soal-card">
          <p className="m-live-soal-teks">Kamu sudah masuk ke arena!</p>
          <div className="m-live-soal-sub">
            {live.sesi?.kuis_judul} · {state.totalSoal} soal · Menunggu guru menekan{' '}
            <strong>Mulai permainan</strong> di Smartboard.
          </div>
        </section>

        <div className="m-hasil-bahas">
          <span className="m-hasil-stat-label">
            Pemain di room ({live.totalPeserta ?? (peringkatTop5?.length || 1)})
          </span>
          {(peringkatTop5 ?? []).map((p, i) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13.5,
                padding: '4px 0',
              }}
            >
              <span>
                #{i + 1} {p.nama}
              </span>
              <span style={{ opacity: 0.8 }}>Tim {p.tim}</span>
            </div>
          ))}
        </div>

        <div className="dolan-spacer" />

        <p className="m-live-hint">
          Layar akan otomatis berpindah ke Soal 1 begitu permainan dimulai.
        </p>
      </div>
    );
  }

  // Fase selesai: Podium sinkron dengan Smartboard
  if (state.fase === 'selesai') {
    return (
      <div className="m-live-wrap">
        <div className="m-live-meta">
          <span>Sesi selesai</span>
          <Link to="/siswa/beranda" className="m-btn-kembali-gelap">
            Beranda
          </Link>
        </div>

        <section className="m-hasil-banner m-hasil-benar">
          <h1 className="m-hasil-judul">Peringkat #{peringkat}</h1>
          <div className="m-hasil-sub">
            Total poin kamu: {poinSesi} poin · {live.sesi?.kuis_judul}
          </div>
        </section>

        <div className="m-hasil-bahas">
          <span className="m-hasil-stat-label">Papan Peringkat Sesi</span>
          {(peringkatTop5 ?? []).map((p, i) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13.5,
                padding: '4px 0',
              }}
            >
              <span>
                #{i + 1} {p.nama}
              </span>
              <strong style={{ color: 'var(--arena-amber)' }}>{p.poin}</strong>
            </div>
          ))}
        </div>

        <div className="dolan-spacer" />

        <button
          type="button"
          className="btn-login-masuk"
          onClick={() => navigate('/siswa/peringkat')}
        >
          Lihat Peringkat Kelas
        </button>
      </div>
    );
  }

  if (!soalAktif) {
    return (
      <div className="m-live-wrap">
        <p className="m-live-hint">Menunggu guru menampilkan soal di Smartboard…</p>
        <Link to="/siswa/beranda" className="btn-sb-outline btn-link-polos">
          ← Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const durasiAwal = Number(state.durasiDetik) || Number(soalAktif.durasiDetik) || 30;
  const sisaDetik = Number(state.sisaDetik) || 0;
  const persenWaktu = durasiAwal > 0 ? Math.round((sisaDetik / durasiAwal) * 100) : 0;

  // Cocokkan hasil jawaban untuk soalAktif saat ini (abaikan hasil lama setelah host menekan Main ulang)
  const hasilUntukSoalIni =
    hasilLokal?.soalId === soalAktif.id && (jawabanSaya || state.fase !== 'menunggu')
      ? hasilLokal
      : jawabanSaya
        ? {
            soalId: soalAktif.id,
            benar: jawabanSaya.benar,
            tambahPoin: null,
            waktuJawab: jawabanSaya.waktuDetik,
            kunci: jawabanSaya.kunci,
            pembahasan: jawabanSaya.pembahasan,
            revived: false,
            tereliminasi,
          }
        : null;

  async function kirimJawabanKeServer({ opsiId = null, isian = null }) {
    if (mengirim || !sesiId || !soalAktif) return;
    setMengirim(true);
    setError('');
    const waktuJawab = Math.max(1, durasiAwal - sisaDetik);
    try {
      const res = await jawabSesiSiswa(sesiId, {
        soalId: soalAktif.id,
        opsiId,
        isian,
        waktuMs: waktuJawab * 1000,
      });
      setHasilLokal({
        soalId: soalAktif.id,
        benar: Boolean(res.benar),
        tambahPoin: Number(res.poinTambahan) || 0,
        waktuJawab,
        revived: Boolean(res.revived),
        tereliminasi: Boolean(res.tereliminasi),
        kunci: res.kunci || '',
        pembahasan:
          res.pembahasan ||
          (res.kunci ? `Kunci jawaban: ${res.kunci}` : 'Jawaban dicatat di server.'),
      });
      setIsianTeks('');
      const terbaru = await ambilStateSesiSiswa(sesiId);
      setLive(terbaru);
    } catch (err) {
      setError(err.message || 'Gagal mengirim jawaban.');
    } finally {
      setMengirim(false);
    }
  }

  function kirimJawabanIsian(e) {
    e.preventDefault();
    if (!isianTeks.trim()) {
      setError('Ketik jawaban singkat terlebih dahulu.');
      return;
    }
    kirimJawabanKeServer({ isian: isianTeks.trim() });
  }

  // Tampilan Hasil Per Soal (otomatis pindah soal ketika guru menekan "Soal berikutnya" di Smartboard!)
  if (hasilUntukSoalIni || state.fase === 'kunci') {
    const benar = hasilUntukSoalIni?.benar ?? false;
    const belumJawab = !hasilUntukSoalIni && state.fase === 'kunci';
    const teksKunci =
      hasilUntukSoalIni?.kunci || kunciTerbukaDetail?.kunci || '';
    const teksBahas =
      hasilUntukSoalIni?.pembahasan ||
      kunciTerbukaDetail?.pembahasan ||
      'Perhatikan pembahasan dari guru di layar Smartboard.';

    return (
      <div className="m-live-wrap">
        <div className="m-live-meta">
          <span>
            Soal {state.indeksSoal + 1} / {state.totalSoal}
          </span>
          <Link to="/siswa/beranda" className="m-btn-kembali-gelap">
            Keluar
          </Link>
        </div>

        <section
          className={
            benar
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
            {benar ? (
              <path d="M20 6L9 17l-5-5" />
            ) : (
              <path d="M18 6L6 18M6 6l12 12" />
            )}
          </svg>
          <h1 className="m-hasil-judul">
            {belumJawab
              ? 'Waktu habis'
              : hasilUntukSoalIni.revived
                ? 'Revival berhasil!'
                : benar
                  ? 'Benar!'
                  : 'Belum tepat'}
          </h1>
          <div className="m-hasil-sub">
            {belumJawab
              ? `Kunci jawaban: ${teksKunci}`
              : benar
                ? `${hasilUntukSoalIni.tambahPoin !== null ? `+${hasilUntukSoalIni.tambahPoin} poin · ` : ''}menjawab dalam ${hasilUntukSoalIni.waktuJawab} detik`
                : `Dijawab dalam ${hasilUntukSoalIni.waktuJawab} detik${teksKunci ? ` · Kunci: ${teksKunci}` : ''}`}
          </div>
        </section>

        {tereliminasi && live.sesi?.mode === 'arena' && (
          <div className="dolan-alert-error">
            Mode Arena: kamu masuk tahap Revival — jawab benar pada soal berikutnya untuk kembali aktif!
          </div>
        )}

        <div className="m-hasil-stat-grid">
          <div className="m-hasil-stat-box">
            <div className="m-hasil-stat-label">Peringkat</div>
            <div className="m-hasil-stat-angka">#{peringkat}</div>
          </div>
          <div className="m-hasil-stat-box">
            <div className="m-hasil-stat-label">Total poin</div>
            <div className="m-hasil-stat-angka m-hasil-stat-amber">
              {poinSesi}
            </div>
          </div>
        </div>

        <div className="m-hasil-bahas">
          <span className="m-hasil-stat-label">Pembahasan</span>
          <span>{teksBahas}</span>
        </div>

        <div className="dolan-spacer" />

        <p className="m-live-hint">
          Menunggu guru menekan <strong>Soal berikutnya</strong> di Smartboard — layar akan berpindah otomatis.
        </p>
      </div>
    );
  }

  // Tampilan Menjawab Soal Speed Clash
  return (
    <div className="m-live-wrap">
      <div className="m-live-meta">
        <span>
          Soal {state.indeksSoal + 1} / {state.totalSoal}
        </span>
        <span>
          {namaTampil} · <strong>{poinSesi} poin</strong>
        </span>
      </div>

      <div className="dolan-timer-track" style={{ margin: 0 }}>
        <div className="dolan-timer-fill" style={{ width: `${persenWaktu}%` }} />
      </div>

      {tereliminasi && live.sesi?.mode === 'arena' && (
        <div className="dolan-alert-error">
          Mode Revival: jawab soal ini dengan benar untuk kembali ke arena (+75 poin)!
        </div>
      )}

      {error !== '' && (
        <div className="dolan-alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="m-live-soal-card">
        <p className="m-live-soal-teks">{soalAktif.teks}</p>
        <div className="m-live-soal-sub">
          Lihat juga di smartboard · {state.jeda ? 'Dijeda guru' : `sisa ${sisaDetik} detik`}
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
            disabled={mengirim}
            placeholder="Ketik jawaban singkatmu…"
            value={isianTeks}
            onChange={(e) => setIsianTeks(e.target.value)}
          />
          <button type="submit" disabled={mengirim} className="btn-login-masuk">
            {mengirim ? 'Memeriksa…' : 'Kirim jawaban'}
          </button>
        </form>
      ) : (
        <div className="m-live-opsi-grid">
          {(soalAktif.opsi ?? []).map((o) => (
            <button
              key={o.id ?? o.huruf}
              type="button"
              disabled={mengirim}
              className={`m-live-opsi-btn ${WARNA_OPSI[o.huruf] ?? 'dolan-btn-a'}`}
              onClick={() => kirimJawabanKeServer({ opsiId: o.id })}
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
