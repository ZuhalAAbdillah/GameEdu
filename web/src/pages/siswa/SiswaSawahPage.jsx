import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import SawahBoard from '../../components/arena/SawahBoard.jsx';
import {
  buatPapanSawahAwal,
  hitungSkorTim,
  nilaiPetak,
} from '../../hooks/useArena.js';
import {
  ambilCacheRoomSiswa,
  ambilStateSesiSiswa,
  gabungSesiSiswa,
  klaimPetakSawahSiswa,
  pilihPetakSawahSiswa,
  simpanCacheRoomSiswa,
  voteSawahSiswa,
} from '../../services/api.js';
import { hubungkanRoomRealtime } from '../../services/socket.js';
import { TIM, WARNA_OPSI } from '../../theme/tokens.js';

function petakanPapan(rows, timAktif) {
  if (!Array.isArray(rows) || rows.length === 0) return buatPapanSawahAwal(timAktif);
  const hasil = {};
  for (const r of rows) {
    if (r.timPemilik) hasil[`${r.baris}-${r.kolom}`] = r.timPemilik;
  }
  return Object.keys(hasil).length > 0 ? hasil : buatPapanSawahAwal(timAktif);
}

export default function SiswaSawahPage() {
  const { kodeRoom } = useParams();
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
  const [petakDipilihLokal, setPetakDipilihLokal] = useState(null);
  const [pilihanSaya, setPilihanSaya] = useState(null);
  const [isianTeks, setIsianTeks] = useState('');
  const [hasilPopup, setHasilPopup] = useState(null);
  const [mengirim, setMengirim] = useState(false);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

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
          setError(err.message || 'Gagal bergabung ke sesi Rebut Sawah.');
          setMemuat(false);
        }
      });
    return () => {
      aktif = false;
    };
  }, [kodeRoom, sesiId]);

  useEffect(() => {
    if (!sesiId) return;
    let aktif = true;
    const sinkron = () => {
      ambilStateSesiSiswa(sesiId)
        .then((res) => {
          if (!aktif) return;
          setLive(res);
          setMemuat(false);
          setError('');
        })
        .catch((err) => {
          if (aktif) {
            setError(err.message || 'Gagal menyinkronkan papan Rebut Sawah.');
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

  if (memuat) {
    return (
      <div className="m-sawah-wrap">
        <p className="sawah-sub">Menyambungkan ke papan Rebut Sawah…</p>
      </div>
    );
  }

  if (!live || !live.state) {
    return (
      <div className="m-sawah-wrap">
        <div className="dolan-alert-error">
          {error || 'Data sesi Rebut Sawah tidak ditemukan.'}
        </div>
        <Link to="/siswa/beranda" className="btn-sawah-kecil btn-link-polos">
          ← Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const { state, soalAktif, papan: papanRows } = live;
  const timAktif = Array.isArray(state.timAktif) && state.timAktif.length > 0
    ? state.timAktif
    : ['A', 'B'];
  const papan = petakanPapan(papanRows, timAktif);
  const idTimSaya = live.tim || profilSiswa?.timDefault || 'A';
  const idTimGiliran = state.timGiliran || timAktif[0] || 'A';
  const adalahGiliranSaya = idTimSaya === idTimGiliran;
  const infoTimSaya = TIM[idTimSaya] ?? TIM.A;
  const infoTimGiliran = TIM[idTimGiliran] ?? TIM.A;
  const skorTim = hitungSkorTim(papan, timAktif);
  const hasilTerakhir = state.hasilTerakhir ?? null;
  const infoTimHasil = hasilTerakhir ? TIM[hasilTerakhir.tim] ?? TIM.A : null;

  async function handleKonfirmasiPetak() {
    if (!petakDipilihLokal || !adalahGiliranSaya || mengirim) return;
    const [baris, kolom] = petakDipilihLokal.split('-').map(Number);
    setMengirim(true);
    setError('');
    try {
      const res = await pilihPetakSawahSiswa(sesiId, { baris, kolom });
      setLive(res);
      setPilihanSaya(null);
      setIsianTeks('');
      setPetakDipilihLokal(null);
    } catch (err) {
      setError(err.message || 'Gagal memilih petak.');
    } finally {
      setMengirim(false);
    }
  }

  async function handleVote(opsi) {
    if (!adalahGiliranSaya) return;
    setPilihanSaya(opsi);
    try {
      const res = await voteSawahSiswa(sesiId, opsi.huruf);
      if (res?.state) {
        setLive((prev) => (prev ? { ...prev, state: res.state } : prev));
      }
    } catch {
      // abaikan bila gagal sementara
    }
  }

  async function handleKirimJawabanTim() {
    if (!soalAktif || !state.petakTerpilih || !adalahGiliranSaya || mengirim) return;
    if (soalAktif.tipe === 'isian' && !isianTeks.trim()) {
      setError('Ketik jawaban tim terlebih dahulu.');
      return;
    }
    if (soalAktif.tipe !== 'isian' && !pilihanSaya) {
      setError('Pilih salah satu opsi jawaban terlebih dahulu.');
      return;
    }

    setMengirim(true);
    setError('');
    try {
      const durasiAwal = Number(state.durasiDetik) || 35;
      const waktuMs = Math.max(1000, (durasiAwal - (Number(state.sisaDetik) || 0)) * 1000);
      const res = await klaimPetakSawahSiswa(sesiId, {
        baris: state.petakTerpilih.baris,
        kolom: state.petakTerpilih.kolom,
        soalId: soalAktif.id,
        opsiId: soalAktif.tipe === 'isian' ? null : pilihanSaya.id,
        isian: soalAktif.tipe === 'isian' ? isianTeks.trim() : null,
        waktuMs,
      });

      setHasilPopup({
        benar: Boolean(res.benar),
        nilai: Number(res.nilai) || 0,
        huruf: pilihanSaya?.huruf || isianTeks.trim(),
        kunci: res.kunci || '',
        pembahasan:
          res.pembahasan ||
          (res.kunci ? `Kunci jawaban: ${res.kunci}` : 'Giliran berpindah ke tim berikutnya.'),
      });
      setPilihanSaya(null);
      setIsianTeks('');
      const terbaru = await ambilStateSesiSiswa(sesiId);
      setLive(terbaru);
    } catch (err) {
      setError(err.message || 'Gagal mengirim jawaban tim.');
    } finally {
      setMengirim(false);
    }
  }

  // Hasil klaim baru saja dikirim
  if (hasilPopup) {
    return (
      <div
        className="m-live-wrap"
        style={{ background: 'var(--arena-bg)', minHeight: '100%' }}
      >
        <section
          className={
            hasilPopup.benar
              ? 'm-hasil-banner m-hasil-benar'
              : 'm-hasil-banner m-hasil-salah'
          }
        >
          <h1 className="m-hasil-judul">
            {hasilPopup.benar ? 'Petak berhasil ditanami!' : 'Belum berhasil'}
          </h1>
          <div className="m-hasil-sub">
            {hasilPopup.benar
              ? `Tim ${infoTimSaya.nama} mendapat +${hasilPopup.nilai} poin!`
              : `Jawaban tim (${hasilPopup.huruf}) belum tepat${hasilPopup.kunci ? ` · Kunci: ${hasilPopup.kunci}` : ''}.`}
          </div>
        </section>

        <div className="m-hasil-bahas">
          <span className="m-hasil-stat-label">Pembahasan</span>
          <span>{hasilPopup.pembahasan}</span>
        </div>

        <div className="dolan-spacer" />

        <button
          type="button"
          className="btn-login-masuk"
          onClick={() => setHasilPopup(null)}
        >
          Kembali ke Papan Sawah
        </button>
      </div>
    );
  }

  // Fase selesai: Pemenang panen
  if (state.fase === 'selesai') {
    return (
      <div
        className="m-live-wrap"
        style={{ background: 'var(--arena-bg)', minHeight: '100%' }}
      >
        <div className="m-live-meta">
          <span>Panen selesai</span>
          <Link to="/siswa/beranda" className="m-btn-kembali-gelap">
            Beranda
          </Link>
        </div>
        <section className="m-hasil-banner m-hasil-benar">
          <h1 className="m-hasil-judul">Juara: Tim {skorTim[0].nama}</h1>
          <div className="m-hasil-sub">
            {skorTim[0].poin} poin · {skorTim[0].petak} petak sawah
          </div>
        </section>
        <div className="m-hasil-bahas">
          <span className="m-hasil-stat-label">Hasil Panen Akhir</span>
          {skorTim.map((t) => (
            <div
              key={t.id}
              style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}
            >
              <span>
                Tim {t.nama} ({t.petak} petak)
              </span>
              <strong style={{ color: 'var(--arena-amber)' }}>{t.poin}</strong>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Fase Diskusi & Voting Tim (sinkron dengan Smartboard!)
  if (state.fase === 'diskusi' && state.petakTerpilih && soalAktif) {
    const labelPetak =
      state.petakTerpilih.nilai === 500
        ? 'Lumbung 500'
        : `petak ${state.petakTerpilih.baris + 1}·${state.petakTerpilih.kolom + 1}`;
    const suaraPerHuruf = state.suaraPerHuruf ?? { A: 0, B: 0, C: 0, D: 0 };

    return (
      <div
        className="m-live-wrap"
        style={{ background: 'var(--arena-bg)', minHeight: '100%' }}
      >
        <div className="m-live-meta">
          <span>
            Tim {infoTimGiliran.nama} · {labelPetak} · {state.petakTerpilih.nilai} poin
          </span>
          <strong style={{ color: 'var(--arena-amber)', fontSize: 15 }}>
            {state.sisaDetik} dtk
          </strong>
        </div>

        {error !== '' && (
          <div className="dolan-alert-error" role="alert">
            {error}
          </div>
        )}

        <section className="m-live-soal-card">
          <p className="m-live-soal-teks">{soalAktif.teks}</p>
        </section>

        <div style={{ fontSize: 12, color: 'var(--arena-sub)' }}>
          {adalahGiliranSaya
            ? 'Pilih jawabanmu. Suara tim tersinkron secara langsung ke semua anggota.'
            : `Sedang giliran Tim ${infoTimGiliran.nama} berdiskusi menjawab petak ini.`}
        </div>

        {soalAktif.tipe === 'isian' ? (
          <input
            type="text"
            className="login-input"
            disabled={!adalahGiliranSaya || mengirim}
            placeholder={
              adalahGiliranSaya
                ? 'Ketik jawaban akhir tim…'
                : `Menunggu Tim ${infoTimGiliran.nama}…`
            }
            value={isianTeks}
            onChange={(e) => setIsianTeks(e.target.value)}
          />
        ) : (
          <div className="m-vote-list">
            {(soalAktif.opsi ?? []).map((o) => {
              const jumlah = Number(suaraPerHuruf[o.huruf]) || 0;
              const terpilih = pilihanSaya?.huruf === o.huruf;
              return (
                <button
                  key={o.id ?? o.huruf}
                  type="button"
                  disabled={!adalahGiliranSaya || mengirim}
                  className={`m-vote-btn ${WARNA_OPSI[o.huruf] ?? 'dolan-btn-a'} ${terpilih ? 'm-vote-btn-aktif' : ''}`}
                  onClick={() => handleVote(o)}
                >
                  <span className="m-vote-huruf">{o.huruf}</span>
                  <span className="m-vote-teks">{o.teks}</span>
                  <span className="m-vote-suara">{jumlah} suara</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="m-vote-catatan">
          {adalahGiliranSaya
            ? 'Suara mayoritas tim otomatis dinilai jika waktu habis, atau ketuk tombol di bawah untuk langsung mengunci jawaban tim.'
            : `Kamu tergabung di Tim ${infoTimSaya.nama}. Tunggu hingga giliran tim kamu tiba.`}
        </div>

        {adalahGiliranSaya && (
          <button
            type="button"
            disabled={mengirim}
            className="btn-login-masuk"
            onClick={handleKirimJawabanTim}
          >
            {mengirim ? 'Memverifikasi…' : 'Kirim jawaban tim (kapten)'}
          </button>
        )}
      </div>
    );
  }

  // Fase Pilih Petak (Deep Forest)
  let labelPilihan = '';
  let nilaiPilihan = 0;
  if (petakDipilihLokal) {
    const [r, c] = petakDipilihLokal.split('-').map(Number);
    nilaiPilihan = nilaiPetak(r, c);
    labelPilihan = nilaiPilihan === 500 ? 'Lumbung 500' : `petak ${r + 1}·${c + 1}`;
  }

  return (
    <div className="m-sawah-wrap">
      <div className="m-join-top">
        <Link to="/siswa/beranda" className="btn-sawah-kecil btn-link-polos">
          ← Beranda
        </Link>
        <span className="sawah-sub">
          Musim {state.ronde}/{state.totalRonde} · Tim {infoTimSaya.nama}
        </span>
      </div>

      {error !== '' && (
        <div className="dolan-alert-error" role="alert">
          {error}
        </div>
      )}

      <section
        className="m-kapten-banner"
        style={{ background: infoTimGiliran.bg, color: infoTimGiliran.fg }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.8 }}>
            Giliran menanam
          </div>
          <div
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 21,
              fontWeight: 700,
            }}
          >
            Tim {infoTimGiliran.nama}
          </div>
        </div>
        <span className="m-kapten-badge">
          {adalahGiliranSaya ? 'Kapten' : 'Menunggu'}
        </span>
      </section>

      {hasilTerakhir && infoTimHasil && (
        <div
          className="sawah-kunci-box"
          style={{ fontSize: 12.5, lineHeight: 1.45 }}
        >
          <strong>
            {hasilTerakhir.benar
              ? `✓ Tim ${infoTimHasil.nama} merebut petak ${hasilTerakhir.baris + 1}·${hasilTerakhir.kolom + 1} (+${hasilTerakhir.nilai} poin)`
              : hasilTerakhir.waktuHabis
                ? `⏱ Waktu Tim ${infoTimHasil.nama} habis · Kunci: ${hasilTerakhir.kunci || '-'}`
                : `✕ Tim ${infoTimHasil.nama} belum tepat · Kunci: ${hasilTerakhir.kunci || '-'}`}
          </strong>
        </div>
      )}

      <div style={{ fontSize: 13, color: '#d6ece3', lineHeight: 1.45 }}>
        {adalahGiliranSaya
          ? 'Pilih satu petak bertanda tunas yang bersebelahan dengan sawah timmu.'
          : `Menunggu Kapten Tim ${infoTimGiliran.nama} memilih petak di papan. Papan diperbarui otomatis.`}
      </div>

      <div className="m-sawah-papan-mini">
        <SawahBoard
          papan={papan}
          idTimGiliran={idTimGiliran}
          petakTerpilih={adalahGiliranSaya ? petakDipilihLokal : null}
          selesai={!adalahGiliranSaya}
          onPilihPetak={(kunci) => {
            if (adalahGiliranSaya) setPetakDipilihLokal(kunci);
          }}
        />
      </div>

      {adalahGiliranSaya ? (
        <button
          type="button"
          disabled={!petakDipilihLokal || mengirim}
          className={
            petakDipilihLokal
              ? 'm-btn-sawah-cta m-btn-sawah-cta-siap'
              : 'm-btn-sawah-cta'
          }
          onClick={handleKonfirmasiPetak}
        >
          {mengirim
            ? 'Membuka soal…'
            : petakDipilihLokal
              ? `Pilih ${labelPilihan} (${nilaiPilihan} poin) →`
              : 'Pilih petak dulu'}
        </button>
      ) : (
        <div className="m-btn-sawah-cta" style={{ display: 'grid', placeItems: 'center' }}>
          Menunggu giliran Tim {infoTimSaya.nama}…
        </div>
      )}
    </div>
  );
}
