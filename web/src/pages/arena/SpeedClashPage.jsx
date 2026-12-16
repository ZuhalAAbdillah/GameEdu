import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import RoomCode from '../../components/arena/RoomCode.jsx';
import Timer from '../../components/arena/Timer.jsx';
import OptionTile from '../../components/arena/OptionTile.jsx';
import Leaderboard from '../../components/arena/Leaderboard.jsx';
import ModalQrRoom from '../../components/guru/ModalQrRoom.jsx';
import { useArena } from '../../hooks/useArena.js';
import {
  ambilStatusLiveSesi,
  kirimAksiHostSesi,
  ubahStatusSesi,
} from '../../services/api.js';
import { hubungkanRoomRealtime } from '../../services/socket.js';

export default function SpeedClashPage() {
  const navigate = useNavigate();
  const { kodeRoom } = useParams();
  const { sesi, soalSesi, memuat, error } = useArena(kodeRoom);

  const [fase, setFase] = useState('menunggu');
  const [indeks, setIndeks] = useState(0);
  const [soalAktifIdServer, setSoalAktifIdServer] = useState(null);
  const [sisaDetik, setSisaDetik] = useState(30);
  const [jeda, setJeda] = useState(false);
  const [jawabanTerbuka, setJawabanTerbuka] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);
  const [statusLive, setStatusLive] = useState({
    peserta: [],
    menjawabPerSoal: {},
    distribusiOpsi: {},
  });

  const terapkanStatusServer = useCallback((res) => {
    if (!res) return;
    setStatusLive({
      peserta: res.peserta ?? [],
      menjawabPerSoal: res.menjawabPerSoal ?? {},
      distribusiOpsi: res.distribusiOpsi ?? {},
    });
    if (res.state) {
      setFase(res.state.fase || 'menunggu');
      setIndeks(Number(res.state.indeksSoal) || 0);
      setSoalAktifIdServer(res.state.soalAktifId ?? null);
      setSisaDetik(Number(res.state.sisaDetik) || 0);
      setJeda(Boolean(res.state.jeda));
      setJawabanTerbuka(
        Boolean(res.state.kunciTerbuka) || res.state.fase === 'kunci'
      );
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
    const idPoll = window.setInterval(muatStatus, 1000);
    return () => {
      aktif = false;
      tutupSocket();
      window.clearInterval(idPoll);
    };
  }, [sesi?.id, sesi?.kodeRoom, kodeRoom, terapkanStatusServer]);

  const soalAktif =
    (soalAktifIdServer
      ? soalSesi.find((s) => Number(s.id) === Number(soalAktifIdServer))
      : null) ?? soalSesi[indeks];
  const durasiAwal = Number(soalAktif?.durasiDetik) || 30;
  const adalahTerakhir = indeks + 1 >= soalSesi.length;
  const tampilPodium = fase === 'selesai';
  const sedangLobby = fase === 'menunggu';

  const jalankanAksi = useCallback(
    async (aksi) => {
      if (!sesi?.id) return;
      try {
        const res = await kirimAksiHostSesi(sesi.id, { aksi });
        terapkanStatusServer(res);
      } catch {
        // abaikan bila koneksi terganggu sementara
      }
    },
    [sesi, terapkanStatusServer]
  );

  useEffect(() => {
    function handleKey(e) {
      if (tampilQr || tampilPodium || !soalAktif) return;
      if (sedangLobby && e.key === 'Enter') {
        e.preventDefault();
        jalankanAksi('mulai');
        return;
      }
      if (sedangLobby) return;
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
  }, [tampilQr, tampilPodium, sedangLobby, soalAktif, jawabanTerbuka, jalankanAksi]);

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

  const pesertaMasuk = statusLive.peserta ?? [];
  const peringkatTop5 = [...pesertaMasuk]
    .sort((a, b) => b.poin - a.poin)
    .slice(0, 5);

  const totalSiswa = pesertaMasuk.length;
  const sudahMenjawab = Number(statusLive.menjawabPerSoal?.[soalAktif.id]) || 0;
  const distribusiAktif = statusLive.distribusiOpsi?.[soalAktif.id] ?? {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    benar: 0,
    salah: 0,
  };

  const kunciOpsi = (soalAktif.opsi ?? []).find((o) => o.isKunci);
  const teksKunci =
    soalAktif.tipe === 'isian'
      ? soalAktif.kunciIsian
      : kunciOpsi
        ? `${kunciOpsi.huruf}. ${kunciOpsi.teks}`
        : '-';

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
              {sedangLobby
                ? `Lobby · ${totalSiswa} pemain`
                : `Soal ${indeks + 1} / ${soalSesi.length}`}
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

        {sedangLobby ? (
          <section className="sb-podium-kartu" aria-label="Lobby peserta Speed Clash">
            <div className="sb-label-bagian">
              Lobby Speed Clash · {soalSesi.length} soal siap dimainkan
            </div>
            <h1 className="sb-judul">Menunggu siswa masuk ke room</h1>
            <p className="sb-sub">
              Minta siswa membuka menu <strong>Gabung</strong> di HP lalu masukkan kode room{' '}
              <strong>{sesi.kodeRoom}</strong> atau pindai QR Room.
            </p>

            <div className="sb-podium-grid">
              {pesertaMasuk.length === 0 ? (
                <div className="sb-podium-slot" style={{ gridColumn: '1 / -1' }}>
                  <div className="sb-podium-nama">Belum ada siswa yang masuk</div>
                  <div className="sb-podium-poin">
                    Peserta yang bergabung otomatis muncul secara realtime di sini.
                  </div>
                </div>
              ) : (
                pesertaMasuk.map((p, idx) => (
                  <div key={p.id} className="sb-podium-slot">
                    <div className="sb-podium-peringkat">#{idx + 1} · Tim {p.tim}</div>
                    <div className="sb-podium-nama">{p.nama}</div>
                    <div className="sb-podium-poin">Siap bertanding</div>
                  </div>
                ))
              )}
            </div>

            <div className="sb-podium-aksi">
              <button
                type="button"
                className="btn-sb-outline"
                onClick={() => setTampilQr(true)}
              >
                Tampilkan QR Room
              </button>
              <button
                type="button"
                className="btn-sb-oranye"
                onClick={() => jalankanAksi('mulai')}
              >
                Mulai permainan →
              </button>
            </div>
          </section>
        ) : tampilPodium ? (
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

              {jawabanTerbuka && (
                <div className="sb-kartu">
                  <div className="sb-label-bagian">Rekap jawaban soal ini</div>
                  <div className="sb-award-list">
                    <div className="sb-award-baris">
                      <span className="sb-rank-nama">Jawaban benar</span>
                      <strong>{distribusiAktif.benar} siswa</strong>
                    </div>
                    <div className="sb-award-baris">
                      <span className="sb-rank-nama">Belum tepat</span>
                      <strong>{distribusiAktif.salah} siswa</strong>
                    </div>
                    {soalAktif.tipe !== 'isian' && (
                      <div className="sb-award-baris" style={{ fontSize: 12, opacity: 0.85 }}>
                        <span>
                          A: {distribusiAktif.A} · B: {distribusiAktif.B}
                          {(soalAktif.opsi?.length ?? 0) > 2
                            ? ` · C: ${distribusiAktif.C} · D: ${distribusiAktif.D}`
                            : ''}
                        </span>
                      </div>
                    )}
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
