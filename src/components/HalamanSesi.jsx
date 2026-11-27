import { useState } from 'react';
import ModalQrRoom from './ModalQrRoom.jsx';

function kelasStatusSesi(status) {
  if (status === 'Berlangsung') return 'pill-sesi pill-sesi-aktif';
  if (status === 'Selesai') return 'pill-sesi pill-sesi-selesai';
  return 'pill-sesi pill-sesi-siap';
}

export default function HalamanSesi({
  daftarSesi,
  onBuatSesi,
  onBukaSmartboardSesi,
  onUbahStatus,
  onHapusSesi,
}) {
  const [idSesiQr, setIdSesiQr] = useState(null);

  const jumlahAktif = daftarSesi.filter((s) => s.status === 'Berlangsung').length;
  const jumlahSiap = daftarSesi.filter((s) => s.status === 'Siap dimainkan').length;
  const sesiQrAktif =
    idSesiQr === null ? null : daftarSesi.find((s) => s.id === idSesiQr) ?? null;

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Kelola sesi game</h1>
          <p className="sub-ket">
            Siapkan room kuis beserta kode QR untuk ditampilkan di Smartboard dan dipindai siswa lewat HP.
          </p>
        </div>
        <button type="button" className="btn-utama" onClick={() => onBuatSesi('speed')}>
          + Buat sesi game
        </button>
      </div>

      <div className="grid-ringkas-kecil">
        <div className="kartu-mini">
          <div className="mini-label">Total sesi</div>
          <div className="mini-angka">{daftarSesi.length}</div>
        </div>
        <div className="kartu-mini">
          <div className="mini-label">Sedang berlangsung</div>
          <div className="mini-angka mini-angka-biru">{jumlahAktif}</div>
        </div>
        <div className="kartu-mini">
          <div className="mini-label">Siap dimainkan</div>
          <div className="mini-angka mini-angka-mint">{jumlahSiap}</div>
        </div>
      </div>

      <section className="kartu-konten">
        <h2 className="judul-bagian">Daftar sesi kelas</h2>

        {daftarSesi.length === 0 ? (
          <p className="teks-kosong">
            Belum ada sesi game. Klik &ldquo;+ Buat sesi game&rdquo; untuk membuat sesi baru.
          </p>
        ) : (
          <div className="daftar-sesi-list">
            {daftarSesi.map((sesi) => (
              <div key={sesi.id} className="kartu-baris-sesi">
                <div
                  className={
                    sesi.kodeTemplate === 'SC'
                      ? 'sesi-thumb thumb-oranye'
                      : 'sesi-thumb thumb-ungu'
                  }
                >
                  {sesi.kodeTemplate}
                </div>

                <div className="sesi-info">
                  <div className="sesi-baris-atas">
                    <strong className="sesi-nama">{sesi.templateNama}</strong>
                    <span className={kelasStatusSesi(sesi.status)}>{sesi.status}</span>
                  </div>
                  <div className="sesi-meta">
                    {sesi.kelas} · {sesi.bab} · {sesi.jumlahSoal} soal · Mode {sesi.mode}
                  </div>
                  <div className="sesi-kode-baris">
                    Kode room: <code className="kode-room">{sesi.kodeRoom}</code>
                    {sesi.peserta > 0 && <span> · {sesi.peserta} siswa bergabung</span>}
                  </div>
                </div>

                <div className="sesi-aksi">
                  <button
                    type="button"
                    className="btn-utama btn-kecil-sesi"
                    onClick={() => onBukaSmartboardSesi(sesi.id)}
                  >
                    Buka di Smartboard
                  </button>
                  <button
                    type="button"
                    className="btn-lihat"
                    onClick={() => setIdSesiQr(sesi.id)}
                  >
                    Tampilkan QR
                  </button>
                  {sesi.status === 'Siap dimainkan' && (
                    <button
                      type="button"
                      className="btn-pakai btn-tanpa-margin"
                      onClick={() => onUbahStatus(sesi.id, 'Berlangsung')}
                    >
                      Mulai sesi
                    </button>
                  )}
                  {sesi.status === 'Berlangsung' && (
                    <button
                      type="button"
                      className="btn-edit"
                      onClick={() => onUbahStatus(sesi.id, 'Selesai')}
                    >
                      Selesaikan
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-hapus-soal"
                    onClick={() => onHapusSesi(sesi.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ModalQrRoom sesi={sesiQrAktif} onTutup={() => setIdSesiQr(null)} />
    </div>
  );
}
