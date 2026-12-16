import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import RoomCode from '../../components/arena/RoomCode.jsx';
import Timer from '../../components/arena/Timer.jsx';
import OptionTile from '../../components/arena/OptionTile.jsx';
import Leaderboard from '../../components/arena/Leaderboard.jsx';
import ModalQrRoom from '../../components/guru/ModalQrRoom.jsx';
import { useArena } from '../../hooks/useArena.js';
import {
  PAKAI_DUMMY,
  ambilStatusLiveSesi,
  kirimAksiHostSesi,
  tambahPoinPesertaSesi,
  ubahStatusSesi,
} from '../../services/api.js';
import { hubungkanRoomRealtime } from '../../services/socket.js';

export default function SpeedClashPage() {
  const navigate = useNavigate();
  const { kodeRoom } = useParams();
  const { sesi, soalSesi, siswaKelas, memuat, error } = useArena(kodeRoom);

  const [indeks, setIndeks] = useState(0);
  const [sisaDetik, setSisaDetik] = useState(30);
  const [jeda, setJeda] = useState(false);
  const [jawabanTerbuka, setJawabanTerbuka] = useState(false);
  const [tampilPodium, setTampilPodium] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);
  const [statusLive, setStatusLive] = useState({ peserta: [], menjawabPerSoal: {} });

  const terapkanStatusServer = useCallback((res) => {
    if (!res) return;
    setStatusLive({
      peserta: res.peserta ?? [],
      menjawabPerSoal: res.menjawabPerSoal ?? {},
    });
    if (res.state) {
      setIndeks(Number(res.state.indeksSoal) || 0);
      setSisaDetik(Number(res.state.sisaDetik) || 0);
      setJeda(Boolean(res.state.jeda));
      setJawabanTerbuka(
        Boolean(res.state.kunciTerbuka) || res.state.fase === 'kunci'
      );
      setTampilPodium(res.state.fase === 'selesai');
    }
  }, []);

  useEffect(() => {
    if (!sesi?.id) return;
    let aktif = true;
    const muatStatus = () => {
      ambilStatusLiveSesi(sesi.id)
        .then((res) => {
          if (aktif && res) terapkanStatusServer(res);
        })
        .catch(() => {});
    };
    muatStatus();
    const tutupSocket = hubungkanRoomRealtime(sesi.kodeRoom || kodeRoom, 'guru', muatStatus);
    const idPoll = window.setInterval(muatStatus, 1500);
    return () => {
      aktif = false;
      tutupSocket();
      window.clearInterval(idPoll);
    };
  }, [sesi?.id, sesi?.kodeRoom, kodeRoom, terapkanStatusServer]);

  const soalAktif = soalSesi[indeks];
  const durasiAwal = Number(soalAktif?.durasiDetik) || 30;
  const adalahTerakhir = indeks + 1 >= soalSesi.length;

  const jalankanAksi = useCallback(
    async (aksi) => {
      if (!sesi?.id) return;
      if (PAKAI_DUMMY) {
        if (aksi === 'jeda') setJeda((p) => !p);
        else if (aksi === 'buka_jawaban') setJawabanTerbuka((p) => !p);
        else if (aksi === 'lanjut_soal') {
          if (adalahTerakhir) setTampilPodium(true);
          else {
            const nextIdx = indeks + 1;
            setIndeks(nextIdx);
            setSisaDetik(Number(soalSesi[nextIdx]?.durasiDetik) || 30);
            setJawabanTerbuka(false);
            setJeda(false);
          }
        } else if (aksi === 'ulang') {
          setIndeks(0);
          setSisaDetik(Number(soalSesi[0]?.durasiDetik) || 30);
          setJeda(false);
          setJawabanTerbuka(false);
          setTampilPodium(false);
        }
        return;
      }
      try {
        const res = await kirimAksiHostSesi(sesi.id, { aksi });
        terapkanStatusServer(res);
      } catch {
        // abaikan bila koneksi terganggu sementara
      }
    },
    [sesi, adalahTerakhir, indeks, soalSesi, terapkanStatusServer]
  );

  useEffect(() => {
    function handleKey(e) {
      if (tampilQr || tampilPodium || !soalAktif) return;
      if (e.code === 'Space') {
        e.preventDefault();
        jalankanAksi('jeda');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        jalankanAksi(!jawabanTerbuka ? 'buka_jawaban' : 'lanjut_soal');
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [tampilQr, tampilPodium, soalAktif, jawabanTerbuka, jalankanAksi]);

  if (memuat) {
    return (
      <div className="sb-halaman">
        <div className="sb-kontainer">Memuat arena Speed Clash…</div>
      </div>
    );
  }

  if (!sesi || !soalAktif) {
    return (
      <div className="sb-halaman">
        <div className="sb-kontainer">
          <p>{error || 'Sesi atau soal tidak ditemukan.'}</p>
          <button
            type="button"
            className="btn-sb-outline"
            onClick={() => navigate('/arena/beranda')}
          >
            ← Kembali ke Beranda Smartboard
          </button>
        </div>
      </div>
    );
  }

  const petaPoinLive = new Map(
    (statusLive.peserta ?? []).map((p) => [p.id, p])
  );
  const siswaDenganSkor = siswaKelas.map((s) => {
    const live = petaPoinLive.get(s.id);
    return {
      ...s,
      poin: live ? Number(live.poin) || 0 : 0,
      tereliminasi: Boolean(live?.tereliminasi),
    };
  });
  const peringkatTop5 = [...siswaDenganSkor]
    .sort((a, b) => b.poin - a.poin)
    .slice(0, 5);

  const totalSiswa = Math.max(statusLive.peserta?.length || 0, siswaKelas.length);
  const sudahMenjawab = Number(statusLive.menjawabPerSoal?.[soalAktif.id]) || 0;

  const kunciOpsi = (soalAktif.opsi ?? []).find((o) => o.isKunci);
  const teksKunci =
    soalAktif.tipe === 'isian'
      ? soalAktif.kunciIsian
      : kunciOpsi
        ? `${kunciOpsi.huruf}. ${kunciOpsi.teks}`
        : '-';

  async function handleTambahPoinSiswa(siswaId, tambahan = 100) {
    try {
      const res = await tambahPoinPesertaSesi(sesi.id, siswaId, tambahan);
      terapkanStatusServer(res);
    } catch {
      // abaikan bila gagal
    }
  }

  async function handleSelesaikanSesi() {
    try {
      await jalankanAksi('selesai');
      await ubahStatusSesi(sesi.id, 'selesai');
    } catch {
      // tetap kembali ke beranda smartboard
    }
    navigate('/arena/beranda');
  }

  return (
    <div className="sb-halaman">
      <div className="sb-kontainer">
        <header className="sb-topbar">
          <div className="sb-speed-brand-teks">
            <Link
              to="/arena/beranda"
              className="sb-speed-judul btn-link-polos"
              title="Kembali ke Beranda Smartboard"
            >
              DOLAN Arena
            </Link>
            <span className="sb-speed-sub">
              Speed Clash · Informatika · {sesi.kuisJudul} · mode{' '}
              {sesi.mode === 'arena' ? 'Arena (Eliminasi + Revival)' : 'Latihan'}
            </span>
          </div>

          <div className="sb-topbar-kanan">
            <div className="sb-nomor-soal">
              Soal {indeks + 1} / {soalSesi.length}
            </div>
            <button
              type="button"
              className="sb-kode-pill"
              onClick={() => setTampilQr(true)}
              title="Klik untuk membuka QR Room"
              style={{ cursor: 'pointer' }}
            >
              <RoomCode kodeRoom={sesi.kodeRoom} inline />
            </button>
          </div>
        </header>

        {tampilPodium ? (
          <section className="sb-podium-kartu" aria-label="Podium pemenang">
            <div className="sb-label-bagian">Sesi selesai · Podium Speed Clash</div>
            <h1 className="sb-judul">
              {peringkatTop5[0]
                ? `Juara 1: ${peringkatTop5[0].nama}`
                : 'Semua soal selesai!'}
            </h1>
            <p className="sb-sub">
              Rekap peringkat akhir kelas {sesi.kelasNama} pada sesi {sesi.nama}.
            </p>

            <div className="sb-podium-grid">
              {peringkatTop5.slice(0, 3).map((s, idx) => (
                <div
                  key={s.id}
                  className={
                    idx === 0
                      ? 'sb-podium-slot sb-podium-juara1'
                      : 'sb-podium-slot'
                  }
                >
                  <div className="sb-podium-peringkat">#{idx + 1}</div>
                  <div className="sb-podium-nama">{s.nama}</div>
                  <div className="sb-podium-poin">{s.poin} poin</div>
                </div>
              ))}
            </div>

            <div className="sb-podium-aksi">
              <button
                type="button"
                className="btn-sb-outline"
                onClick={() => jalankanAksi('ulang')}
              >
                Main ulang
              </button>
              <button
                type="button"
                className="btn-sb-oranye"
                onClick={handleSelesaikanSesi}
              >
                Simpan &amp; Selesaikan sesi
              </button>
            </div>
          </section>
        ) : (
          <div className="sb-live-grid">
            <div className="sb-live-kiri">
              <div className="sb-kotak-soal">
                <p className="sb-soal-besar">{soalAktif.teks}</p>

                {jawabanTerbuka && (
                  <div className="sb-kotak-bahas">
                    <strong>Kunci jawaban: {teksKunci}</strong>
                    {soalAktif.pembahasan && (
                      <p className="sb-bahas-teks">{soalAktif.pembahasan}</p>
                    )}
                  </div>
                )}
              </div>

              {soalAktif.tipe === 'isian' ? (
                <div className="sb-isian-box">
                  {jawabanTerbuka ? (
                    <>
                      <div className="sb-isian-label">Jawaban benar</div>
                      <div className="sb-isian-nilai">{soalAktif.kunciIsian}</div>
                    </>
                  ) : (
                    <div className="sb-isian-tunggu">
                      Siswa sedang mengetik jawaban singkat di aplikasi DOLAN…
                    </div>
                  )}
                </div>
              ) : (
                <div className="sb-grid-opsi">
                  {(soalAktif.opsi ?? []).map((o) => (
                    <OptionTile
                      key={o.huruf}
                      opsi={o}
                      jawabanTerbuka={jawabanTerbuka}
                    />
                  ))}
                </div>
              )}
            </div>

            <aside className="sb-live-kanan" aria-label="Status arena">
              <Timer
                sisaDetik={sisaDetik}
                durasiAwal={durasiAwal}
                sudahMenjawab={sudahMenjawab}
                totalSiswa={totalSiswa}
                jeda={jeda}
                onToggleJeda={() => jalankanAksi('jeda')}
              />

              <Leaderboard judul="Papan peringkat" daftar={peringkatTop5} />

              {jawabanTerbuka && siswaDenganSkor.length > 0 && (
                <div className="sb-kartu">
                  <div className="sb-label-bagian">Beri poin tambahan</div>
                  <div className="sb-award-list">
                    {siswaDenganSkor.map((s) => (
                      <div key={s.id} className="sb-award-baris">
                        <span className="sb-rank-nama">
                          {s.nama}
                          {s.tereliminasi ? ' (Revival)' : ''}
                        </span>
                        <button
                          type="button"
                          className="btn-sb-kecil"
                          onClick={() => handleTambahPoinSiswa(s.id, 100)}
                        >
                          +100
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="sb-aksi-bawah">
                <button
                  type="button"
                  className="btn-sb-outline"
                  onClick={() => jalankanAksi('buka_jawaban')}
                >
                  {jawabanTerbuka ? 'Tutup kunci' : 'Buka jawaban'}
                </button>
                <button
                  type="button"
                  className="btn-sb-oranye"
                  onClick={() => jalankanAksi('lanjut_soal')}
                >
                  {adalahTerakhir ? 'Lihat podium' : 'Soal berikutnya'}
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <ModalQrRoom sesi={tampilQr ? sesi : null} onTutup={() => setTampilQr(false)} />
    </div>
  );
}
