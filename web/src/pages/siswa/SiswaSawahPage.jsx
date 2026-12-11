import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import SawahBoard from '../../components/arena/SawahBoard.jsx';
import {
  buatPapanSawahAwal,
  nilaiPetak,
  pilihSoalUntukPetak,
} from '../../hooks/useArena.js';
import {
  ambilCacheRoomSiswa,
  gabungSesiSiswa,
} from '../../services/api.js';
import { TIM, WARNA_OPSI } from '../../theme/tokens.js';

function petakanPapan(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return buatPapanSawahAwal();
  const hasil = {};
  for (const r of rows) {
    if (r.timPemilik) hasil[`${r.baris}-${r.kolom}`] = r.timPemilik;
  }
  return Object.keys(hasil).length > 0 ? hasil : buatPapanSawahAwal();
}

export default function SiswaSawahPage() {
  const { kodeRoom } = useParams();
  const { profilSiswa } = useOutletContext();

  const cacheAwal = ambilCacheRoomSiswa();
  const cocokCacheAwal =
    cacheAwal &&
    String(cacheAwal.sesi?.kode_room).replace(/\D/g, '') ===
    String(kodeRoom).replace(/\D/g, '');

  const [dataRoom, setDataRoom] = useState(cocokCacheAwal ? cacheAwal : null);
  const [papan, setPapan] = useState(() =>
    petakanPapan(cocokCacheAwal ? cacheAwal.papan : null)
  );
  const [petakDipilih, setPetakDipilih] = useState(null);
  const [tahap, setTahap] = useState('pilih'); // 'pilih' | 'diskusi' | 'hasil'
  const [suaraTim, setSuaraTim] = useState({ A: 0, B: 0, C: 0, D: 0 });
  const [pilihanSaya, setPilihanSaya] = useState(null);
  const [sisaDetik, setSisaDetik] = useState(40);
  const [hasilKlaim, setHasilKlaim] = useState(null);
  const [memuat, setMemuat] = useState(!cocokCacheAwal);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cocokCacheAwal) return;
    let aktif = true;
    gabungSesiSiswa(kodeRoom)
      .then((res) => {
        if (!aktif) return;
        setDataRoom(res);
        setPapan(petakanPapan(res.papan));
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat papan Rebut Sawah.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [kodeRoom, cocokCacheAwal]);

  useEffect(() => {
    if (tahap !== 'diskusi' || sisaDetik <= 0) return;
    const id = window.setInterval(() => {
      setSisaDetik((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [tahap, sisaDetik]);

  const idTimSaya = dataRoom?.tim || profilSiswa?.timDefault || 'A';
  const infoTim = TIM[idTimSaya] ?? TIM.A;
  const daftarSoal = dataRoom?.soal ?? [];

  let nilaiDipilih = 200;
  let labelPetak = 'petak 1·2';
  let soalAktif = daftarSoal[0] ?? null;

  if (petakDipilih) {
    const [r, c] = petakDipilih.split('-').map(Number);
    nilaiDipilih = nilaiPetak(r, c);
    labelPetak = nilaiDipilih === 500 ? 'Lumbung 500' : `petak ${r + 1}·${c + 1}`;
    soalAktif = pilihSoalUntukPetak(daftarSoal, nilaiDipilih, r + c);
  }

  if (memuat) {
    return (
      <div className="m-sawah-wrap">
        <p className="sawah-sub">Memuat papan Rebut Sawah…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-sawah-wrap">
        <div className="dolan-alert-error">{error}</div>
        <Link to="/siswa/beranda" className="btn-sawah-kecil btn-link-polos">
          ← Kembali ke Beranda
        </Link>
      </div>
    );
  }

  function mulaiDiskusiTim() {
    if (!petakDipilih) return;
    setSuaraTim({ A: 0, B: 0, C: 0, D: 0 });
    setPilihanSaya(null);
    setSisaDetik(Number(soalAktif?.durasiDetik) || 40);
    setTahap('diskusi');
  }

  function pilihVote(huruf) {
    setSuaraTim((prev) => {
      const baru = { ...prev };
      if (pilihanSaya && baru[pilihanSaya] > 0) baru[pilihanSaya] -= 1;
      baru[huruf] = (baru[huruf] || 0) + 1;
      return baru;
    });
    setPilihanSaya(huruf);
  }

  function kirimJawabanTim() {
    const opsiList = soalAktif?.opsi ?? [];
    const hurufTerbanyak =
      pilihanSaya ||
      Object.entries(suaraTim).sort((a, b) => b[1] - a[1])[0]?.[0] ||
      'A';
    const opsiDipilih = opsiList.find((o) => o.huruf === hurufTerbanyak);
    const benar = Boolean(opsiDipilih?.isKunci);

    if (benar && petakDipilih) {
      setPapan((prev) => ({ ...prev, [petakDipilih]: idTimSaya }));
    }
    setHasilKlaim({
      benar,
      huruf: hurufTerbanyak,
      nilai: nilaiDipilih,
      pembahasan:
        soalAktif?.pembahasan ||
        'Diskusikan kembali konsep utama dengan anggota tim.',
    });
    setTahap('hasil');
  }

  // Layar 23: Diskusi dan jawab tim (Dark Navy)
  if (tahap === 'diskusi' && soalAktif) {
    return (
      <div
        className="m-live-wrap"
        style={{ background: 'var(--arena-bg)', minHeight: '100%' }}
      >
        <div className="m-live-meta">
          <span>
            Tim {infoTim.nama} · {labelPetak} · {nilaiDipilih} poin
          </span>
          <strong style={{ color: 'var(--arena-amber)', fontSize: 15 }}>
            {sisaDetik} dtk
          </strong>
        </div>

        <section className="m-live-soal-card">
          <p className="m-live-soal-teks">{soalAktif.teks}</p>
        </section>

        <div style={{ fontSize: 12, color: 'var(--arena-sub)' }}>
          Pilih jawabanmu. Suara tim terlihat oleh semua anggota.
        </div>

        <div className="m-vote-list">
          {(soalAktif.opsi ?? []).map((o) => {
            const jumlah = suaraTim[o.huruf] || 0;
            const terpilih = pilihanSaya === o.huruf;
            return (
              <button
                key={o.id ?? o.huruf}
                type="button"
                className={`m-vote-btn ${WARNA_OPSI[o.huruf] ?? 'dolan-btn-a'} ${terpilih ? 'm-vote-btn-aktif' : ''}`}
                onClick={() => pilihVote(o.huruf)}
              >
                <span className="m-vote-huruf">{o.huruf}</span>
                <span className="m-vote-teks">{o.teks}</span>
                <span className="m-vote-suara">{jumlah} suara</span>
              </button>
            );
          })}
        </div>

        <div className="m-vote-catatan">
          Kapten mengirim jawaban akhir tim. Jawaban dengan suara terbanyak
          ditandai sebagai saran.
        </div>

        <button
          type="button"
          className="btn-login-masuk"
          onClick={kirimJawabanTim}
        >
          Kirim jawaban tim (kapten)
        </button>
      </div>
    );
  }

  // Hasil klaim petak
  if (tahap === 'hasil' && hasilKlaim) {
    return (
      <div
        className="m-live-wrap"
        style={{ background: 'var(--arena-bg)', minHeight: '100%' }}
      >
        <section
          className={
            hasilKlaim.benar
              ? 'm-hasil-banner m-hasil-benar'
              : 'm-hasil-banner m-hasil-salah'
          }
        >
          <h1 className="m-hasil-judul">
            {hasilKlaim.benar ? 'Petak berhasil ditanami!' : 'Belum berhasil'}
          </h1>
          <div className="m-hasil-sub">
            {hasilKlaim.benar
              ? `Tim ${infoTim.nama} mendapat +${hasilKlaim.nilai} poin dari ${labelPetak}.`
              : `Jawaban tim (${hasilKlaim.huruf}) belum tepat. Petak tetap kosong.`}
          </div>
        </section>

        <div className="m-hasil-bahas">
          <span className="m-hasil-stat-label">Pembahasan</span>
          <span>{hasilKlaim.pembahasan}</span>
        </div>

        <div className="dolan-spacer" />

        <button
          type="button"
          className="btn-login-masuk"
          onClick={() => {
            setPetakDipilih(null);
            setHasilKlaim(null);
            setTahap('pilih');
          }}
        >
          Kembali ke Papan Sawah
        </button>
      </div>
    );
  }

  // Layar 22: Kapten memilih petak (Deep Forest)
  return (
    <div className="m-sawah-wrap">
      <div className="m-join-top">
        <Link to="/siswa/beranda" className="btn-sawah-kecil btn-link-polos">
          ← Beranda
        </Link>
        <span className="sawah-sub">Room {kodeRoom}</span>
      </div>

      <section
        className="m-kapten-banner"
        style={{ background: infoTim.bg, color: infoTim.fg }}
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
            Tim {infoTim.nama}
          </div>
        </div>
        <span className="m-kapten-badge">Kapten</span>
      </section>

      <div style={{ fontSize: 13, color: '#d6ece3', lineHeight: 1.45 }}>
        Pilih satu petak bertanda tunas yang bersebelahan dengan sawah timmu.
      </div>

      <div className="m-sawah-papan-mini">
        <SawahBoard
          papan={papan}
          idTimGiliran={idTimSaya}
          petakTerpilih={petakDipilih}
          selesai={false}
          onPilihPetak={setPetakDipilih}
        />
      </div>

      <button
        type="button"
        disabled={!petakDipilih}
        className={
          petakDipilih
            ? 'm-btn-sawah-cta m-btn-sawah-cta-siap'
            : 'm-btn-sawah-cta'
        }
        onClick={mulaiDiskusiTim}
      >
        {petakDipilih
          ? `Pilih ${labelPetak} (${nilaiDipilih} poin) →`
          : 'Pilih petak dulu'}
      </button>
    </div>
  );
}
