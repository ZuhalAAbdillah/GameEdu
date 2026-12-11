import { useState } from 'react';
import StatusBadge from './StatusBadge.jsx';

function formatJadwalSesi(jadwal) {
  if (!jadwal) return 'Belum dijadwalkan';
  const teks = String(jadwal);
  if (!/^\d{4}-\d{2}-\d{2}/.test(teks)) return teks;
  const tgl = new Date(teks);
  if (Number.isNaN(tgl.getTime())) return teks;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(tgl);
}

export default function SesiTable({
  daftarSesi,
  onBukaSmartboard,
  onLihatLaporan,
  onEdit,
  onTampilQr,
  onUbahStatus,
  onDuplikat,
  onHapus,
}) {
  const [idKonfirmasiHapus, setIdKonfirmasiHapus] = useState(null);

  if (daftarSesi.length === 0) {
    return (
      <p className="teks-kosong">
        Belum ada sesi pada tab ini. Klik &ldquo;+ Buat sesi&rdquo;.
      </p>
    );
  }

  return (
    <div className="tabel-bungkus">
      <table className="tabel-desain">
        <thead>
          <tr>
            <th>Sesi</th>
            <th>Template</th>
            <th>Kelas</th>
            <th>Jadwal</th>
            <th>Status</th>
            <th aria-label="Aksi" />
          </tr>
        </thead>
        <tbody>
          {daftarSesi.map((sesi) => {
            const adalahSawah = sesi.template === 'rebut_sawah';
            const sedangKonfirmasi = idKonfirmasiHapus === sesi.id;
            const modeLabel = sesi.mode === 'arena' ? 'Arena' : 'Latihan';

            return (
              <tr key={sesi.id}>
                <td>
                  <div className="sesi-nama-tebal">{sesi.nama}</div>
                  <div className="soal-meta">
                    {sesi.kuisJudul} · mode {modeLabel}
                  </div>
                </td>
                <td>
                  <span
                    className={
                      adalahSawah
                        ? 'pill-bloom-kecil badge-mint'
                        : 'pill-bloom-kecil badge-oranye'
                    }
                  >
                    {adalahSawah ? 'Rebut Sawah' : 'Speed Clash'}
                  </span>
                </td>
                <td className="kolom-sekunder">{sesi.kelasNama}</td>
                <td className="kolom-sekunder">{formatJadwalSesi(sesi.jadwal)}</td>
                <td>
                  <StatusBadge status={sesi.status} />
                </td>
                <td>
                  {sedangKonfirmasi ? (
                    <div className="tabel-aksi-baris">
                      <button
                        type="button"
                        className="btn-bahaya-kecil"
                        onClick={() => {
                          setIdKonfirmasiHapus(null);
                          onHapus(sesi.id);
                        }}
                      >
                        Ya, hapus
                      </button>
                      <button
                        type="button"
                        className="btn-tabel-putih"
                        onClick={() => setIdKonfirmasiHapus(null)}
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="tabel-aksi-baris">
                      {sesi.status === 'berlangsung' && (
                        <button
                          type="button"
                          className="btn-aksi-teal"
                          onClick={() => onBukaSmartboard(sesi)}
                        >
                          Buka di smartboard
                        </button>
                      )}
                      {sesi.status === 'terjadwal' && (
                        <button
                          type="button"
                          className="btn-aksi-lembut"
                          onClick={async () => {
                            await onUbahStatus(sesi.id, 'berlangsung');
                            onBukaSmartboard(sesi);
                          }}
                        >
                          Mulai sekarang
                        </button>
                      )}
                      {sesi.status === 'selesai' && (
                        <button
                          type="button"
                          className="btn-aksi-lembut"
                          onClick={() => onLihatLaporan(sesi.kelasId)}
                        >
                          Lihat laporan
                        </button>
                      )}
                      {sesi.status === 'draf' && (
                        <button
                          type="button"
                          className="btn-aksi-lembut"
                          onClick={() => onUbahStatus(sesi.id, 'terjadwal')}
                        >
                          Lanjutkan
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-tabel-putih"
                        onClick={() => onEdit(sesi)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-tabel-putih"
                        onClick={() => onTampilQr(sesi)}
                      >
                        QR
                      </button>
                      <button
                        type="button"
                        className="btn-tabel-putih"
                        onClick={() => onDuplikat(sesi)}
                      >
                        Duplikat
                      </button>
                      <button
                        type="button"
                        className="btn-tabel-hapus"
                        onClick={() => setIdKonfirmasiHapus(sesi.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
