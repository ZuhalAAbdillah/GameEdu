import { useState } from 'react';
import { hitungPeringkatDiKelas } from '../../lib/kuis.js';

const TAB_BAWAH = [
  {
    id: 'beranda',
    label: 'Beranda',
    icon: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  },
  {
    id: 'latihan',
    label: 'Latihan',
    icon: 'M4 5h16M4 12h16M4 19h10',
  },
  {
    id: 'peringkat',
    label: 'Peringkat',
    icon: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3',
  },
  {
    id: 'profil',
    label: 'Profil',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  },
];

export default function BerandaSiswa({
  siswaAktif,
  profilGuru,
  daftarSoal,
  daftarSesi,
  daftarKelas,
  onBukaJoin,
  onMulaiLatihan,
  onMulaiModeTim,
  onKeluarSiswa,
}) {
  const [tabAktif, setTabAktif] = useState('beranda');

  const kelasObj =
    daftarKelas.find((k) => k.nama === siswaAktif.kelas) ?? daftarKelas[0];
  const daftarSiswaKelas = kelasObj?.siswa ?? [];

  const dataSiswaTercatat = daftarSiswaKelas.find(
    (s) => String(s.nis) === String(siswaAktif.nis)
  );
  const poinSiswa = dataSiswaTercatat?.poin ?? siswaAktif.poin;
  const akurasiSiswa = dataSiswaTercatat?.akurasi ?? siswaAktif.akurasi;

  const { peringkat, totalPeserta } = hitungPeringkatDiKelas(
    daftarSiswaKelas,
    siswaAktif.nama,
    poinSiswa
  );

  const sesiKelas = daftarSesi.filter(
    (s) => s.kelas === siswaAktif.kelas && s.status !== 'Selesai'
  );
  const sesiBerlangsung =
    sesiKelas.find((s) => s.status === 'Berlangsung') ?? sesiKelas[0] ?? null;

  const babUnik = Array.from(new Set(daftarSoal.map((s) => s.bab)));
  const daftarLatihan = babUnik.map((bab, idx) => {
    const soalBab = daftarSoal.filter((s) => s.bab === bab);
    const potongan = bab.split(' · ');
    return {
      bab,
      kode: potongan[0] || `Bab ${idx + 1}`,
      judul: potongan[1] || bab,
      mapel: soalBab[0]?.mapel ?? 'Informatika',
      jumlah: soalBab.length,
      warnaKelas: idx % 2 === 0 ? 'dolan-thumb-oranye' : 'dolan-thumb-mint',
    };
  });

  const namaDepan = siswaAktif.nama.trim().split(' ')[0] || 'Siswa';
  const inisial = siswaAktif.nama
    .trim()
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const papanPeringkat = [...daftarSiswaKelas].sort((a, b) => b.poin - a.poin);

  return (
    <div className="dolan-terang">
      <div className="dolan-konten-scroll">
        <div className="dolan-header-siswa">
          <div className="dolan-avatar-siswa">{inisial || 'SW'}</div>
          <div className="dolan-sapa-blok">
            <div className="dolan-sapa-kelas">
              {siswaAktif.kelas} · NIS {siswaAktif.nis}
            </div>
            <div className="dolan-sapa-nama">Hai, {namaDepan}</div>
          </div>
          <button
            type="button"
            className="btn-dolan-keluar-kecil"
            onClick={onKeluarSiswa}
            title="Keluar dari akun siswa"
          >
            Keluar
          </button>
        </div>

        {tabAktif === 'beranda' && (
          <>
            {sesiBerlangsung && (
              <section className="dolan-hero-card">
                <div className="dolan-live-label">
                  <span className="dolan-live-dot" aria-hidden="true" />
                  <span>
                    {sesiBerlangsung.status === 'Berlangsung'
                      ? 'Sedang berlangsung di kelasmu'
                      : 'Sesi siap dimainkan di kelasmu'}
                  </span>
                </div>
                <div className="dolan-hero-judul">
                  {sesiBerlangsung.templateNama}
                  <br />
                  {sesiBerlangsung.bab}
                </div>
                <div className="dolan-hero-meta">
                  {profilGuru.nama} · Kode {sesiBerlangsung.kodeRoom}
                </div>
                <button
                  type="button"
                  className="btn-dolan-gabung"
                  onClick={() => onBukaJoin(sesiBerlangsung.kodeRoom)}
                >
                  <span>Gabung sekarang</span>
                  <span className="btn-dolan-gabung-panah" aria-hidden="true">
                    →
                  </span>
                </button>
              </section>
            )}

            <button
              type="button"
              className="dolan-kartu-kode"
              onClick={() => onBukaJoin('')}
            >
              <span className="dolan-ikon-qr" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <path d="M14 14h3v3h-3zM20 20h.01" />
                </svg>
              </span>
              <span className="dolan-kartu-kode-teks">
                <span className="dolan-kartu-kode-judul">Punya kode room?</span>
                <span className="dolan-kartu-kode-sub">
                  Ketik kode atau pindai QR di smartboard
                </span>
              </span>
              <span className="dolan-panah-biru" aria-hidden="true">
                →
              </span>
            </button>

            <div className="dolan-grid-stat">
              <div className="dolan-stat-card">
                <div className="dolan-stat-label">Poin minggu ini</div>
                <div className="dolan-stat-nilai">{poinSiswa}</div>
                <div className="stat-bar">
                  <div
                    className="stat-bar-isi stat-bar-oranye"
                    style={{ width: `${Math.min(100, Math.round(poinSiswa / 12))}%` }}
                  />
                </div>
                <div className="dolan-stat-sub stat-nilai-oranye">Aktif</div>
              </div>

              <div className="dolan-stat-card">
                <div className="dolan-stat-label">Peringkat kelas</div>
                <div className="dolan-stat-nilai">#{peringkat}</div>
                <div className="stat-bar">
                  <div className="stat-bar-isi stat-bar-mint" style={{ width: '88%' }} />
                </div>
                <div className="dolan-stat-sub stat-nilai-mint">
                  dari {totalPeserta}
                </div>
              </div>

              <div className="dolan-stat-card">
                <div className="dolan-stat-label">Akurasi</div>
                <div className="dolan-stat-nilai">{akurasiSiswa}%</div>
                <div className="stat-bar">
                  <div
                    className="stat-bar-isi stat-bar-biru"
                    style={{ width: `${akurasiSiswa}%` }}
                  />
                </div>
                <div className="dolan-stat-sub stat-nilai-biru">Konsisten</div>
              </div>
            </div>

            <div className="dolan-seksi-kepala">
              <h2 className="dolan-seksi-judul">Mode permainan</h2>
            </div>

            <div className="dolan-card-latihan dolan-card-tim">
              <div className="dolan-thumb-bab dolan-thumb-sawah">TG</div>
              <div className="dolan-latihan-info">
                <div className="dolan-latihan-judul">Rebut Sawah (Mode Tim)</div>
                <div className="dolan-latihan-sub">
                  Kapten pilih petak · Diskusi &amp; voting suara tim
                </div>
              </div>
              <button
                type="button"
                className="btn-dolan-main"
                onClick={onMulaiModeTim}
              >
                Buka
              </button>
            </div>

            <div className="dolan-seksi-kepala">
              <h2 className="dolan-seksi-judul">Latihan mandiri</h2>
              <button
                type="button"
                className="btn-link-tambah"
                onClick={() => setTabAktif('latihan')}
              >
                Semua
              </button>
            </div>

            <div className="dolan-list-latihan">
              {daftarLatihan.slice(0, 2).map((l) => (
                <div key={l.bab} className="dolan-card-latihan">
                  <div className={`dolan-thumb-bab ${l.warnaKelas}`}>{l.kode}</div>
                  <div className="dolan-latihan-info">
                    <div className="dolan-latihan-judul">{l.judul}</div>
                    <div className="dolan-latihan-sub">
                      {l.mapel} · {l.jumlah} soal
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-dolan-main"
                    onClick={() => onMulaiLatihan(l.bab)}
                  >
                    Main
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {tabAktif === 'latihan' && (
          <div className="dolan-list-latihan">
            <h2 className="dolan-seksi-judul">Semua latihan mandiri</h2>
            {daftarLatihan.map((l) => (
              <div key={l.bab} className="dolan-card-latihan">
                <div className={`dolan-thumb-bab ${l.warnaKelas}`}>{l.kode}</div>
                <div className="dolan-latihan-info">
                  <div className="dolan-latihan-judul">{l.judul}</div>
                  <div className="dolan-latihan-sub">
                    {l.mapel} · {l.jumlah} soal
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-dolan-main"
                  onClick={() => onMulaiLatihan(l.bab)}
                >
                  Main
                </button>
              </div>
            ))}
          </div>
        )}

        {tabAktif === 'peringkat' && (
          <div className="dolan-list-latihan">
            <h2 className="dolan-seksi-judul">Peringkat · {siswaAktif.kelas}</h2>
            {papanPeringkat.map((s, idx) => {
              const iniSaya = String(s.nis) === String(siswaAktif.nis);
              return (
                <div
                  key={s.id}
                  className={
                    iniSaya
                      ? 'dolan-card-latihan dolan-card-saya'
                      : 'dolan-card-latihan'
                  }
                >
                  <div className="dolan-thumb-bab dolan-thumb-oranye">
                    #{idx + 1}
                  </div>
                  <div className="dolan-latihan-info">
                    <div className="dolan-latihan-judul">
                      {s.nama} {iniSaya ? '(Kamu)' : ''}
                    </div>
                    <div className="dolan-latihan-sub">Akurasi {s.akurasi}%</div>
                  </div>
                  <div className="poin-peringkat">{s.poin} poin</div>
                </div>
              );
            })}
          </div>
        )}

        {tabAktif === 'profil' && (
          <div className="dolan-list-latihan">
            <h2 className="dolan-seksi-judul">Akun siswa terverifikasi</h2>

            <div className="dolan-card-profil">
              <div className="profil-baris-data">
                <span className="profil-label-data">Nama lengkap</span>
                <strong>{siswaAktif.nama}</strong>
              </div>
              <div className="profil-baris-data">
                <span className="profil-label-data">NIS</span>
                <strong>{siswaAktif.nis}</strong>
              </div>
              <div className="profil-baris-data">
                <span className="profil-label-data">Kelas</span>
                <strong>{siswaAktif.kelas}</strong>
              </div>
              <div className="profil-baris-data">
                <span className="profil-label-data">Wali kelas</span>
                <strong>{kelasObj?.wali ?? '-'}</strong>
              </div>
              <div className="profil-baris-data">
                <span className="profil-label-data">Sekolah</span>
                <strong>{profilGuru.sekolah}</strong>
              </div>
              <p className="sub-ket">
                Identitas akun terkunci mengikuti data kelas resmi agar tidak dapat diubah
                atau dipakai siswa lain.
              </p>
            </div>

            <div className="dolan-card-profil">
              <button
                type="button"
                className="btn-bahaya"
                onClick={onKeluarSiswa}
              >
                Keluar dari akun siswa
              </button>
            </div>
          </div>
        )}
      </div>

      <nav className="dolan-bottom-nav" aria-label="Navigasi siswa">
        {TAB_BAWAH.map((t) => {
          const aktif = tabAktif === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={aktif ? 'dolan-tab dolan-tab-aktif' : 'dolan-tab'}
              onClick={() => setTabAktif(t.id)}
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={t.icon} />
              </svg>
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
