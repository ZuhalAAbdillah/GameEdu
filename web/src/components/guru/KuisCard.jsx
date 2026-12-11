import StatusBadge from './StatusBadge.jsx';

const WARNA_KODE = [
  'kuis-badge-oranye',
  'kuis-badge-ungu',
  'kuis-badge-mint',
  'kuis-badge-pink',
];

function buatKodeKuis(kuis, indeks) {
  const cocok = String(kuis.bab ?? '').match(/Bab\s*(\d+)/i);
  if (cocok) return `B${cocok[1]}`;
  return `K${indeks + 1}`;
}

export default function KuisCard({
  kuis,
  indeks = 0,
  aktif,
  konfirmasiHapus = false,
  onPilih,
  onEdit,
  onToggleStatus,
  onMintaHapus,
  onKonfirmasiHapus,
  onBatalHapus,
}) {
  const daftarSoal = kuis.soal ?? [];
  const total = daftarSoal.length;
  const c12 = daftarSoal.filter((s) => s.bloom === 'C1' || s.bloom === 'C2').length;
  const c3 = daftarSoal.filter((s) => s.bloom === 'C3').length;
  const c46 = total - c12 - c3;

  const p12 = total === 0 ? 0 : Math.round((c12 / total) * 100);
  const p3 = total === 0 ? 0 : Math.round((c3 / total) * 100);
  const p46 = total === 0 ? 0 : Math.max(0, 100 - p12 - p3);

  return (
    <article
      className={aktif ? 'kartu-kuis-desain kartu-kuis-desain-aktif' : 'kartu-kuis-desain'}
    >
      <div className="kuis-kepala-baris">
        <div className={`kuis-kode-kotak ${WARNA_KODE[indeks % WARNA_KODE.length]}`}>
          {buatKodeKuis(kuis, indeks)}
        </div>
        <button
          type="button"
          className="btn-pilih-kuis"
          onClick={() => onPilih(kuis.id, false)}
        >
          <div className="kartu-kuis-judul">{kuis.judul}</div>
          <div className="kartu-kuis-meta">
            {kuis.mapel} · {kuis.kelasSasaran}
          </div>
        </button>
      </div>

      <div className="kuis-stat-baris">
        <span className="kuis-jumlah-soal">{total} soal</span>
        <button
          type="button"
          className="btn-status-toggle"
          title="Klik untuk ubah status Siap / Draf"
          onClick={() =>
            onToggleStatus(kuis.id, kuis.status === 'siap' ? 'draf' : 'siap')
          }
        >
          <StatusBadge status={kuis.status} />
        </button>
      </div>

      <div
        className="bloom-segmen-bar"
        title={
          total === 0
            ? 'Belum ada soal'
            : `C1–C2: ${c12} · C3: ${c3} · C4–C6: ${c46}`
        }
      >
        {p12 > 0 && <div className="segmen-c12" style={{ width: `${p12}%` }} />}
        {p3 > 0 && <div className="segmen-c3" style={{ width: `${p3}%` }} />}
        {p46 > 0 && <div className="segmen-c46" style={{ width: `${p46}%` }} />}
      </div>

      {konfirmasiHapus ? (
        <div className="kuis-konfirmasi-hapus" role="alert">
          <span>Hapus kuis &amp; soalnya?</span>
          <div className="kuis-konfirmasi-tombol">
            <button
              type="button"
              className="btn-bahaya-kecil"
              onClick={() => onKonfirmasiHapus(kuis.id)}
            >
              Ya, hapus
            </button>
            <button
              type="button"
              className="btn-kuis-edit-kecil"
              onClick={onBatalHapus}
            >
              Batal
            </button>
          </div>
        </div>
      ) : (
        <div className="kartu-kuis-aksi">
          <button
            type="button"
            className="btn-kuis-lihat"
            onClick={() => onPilih(kuis.id, true)}
          >
            Lihat soal
          </button>
          <button
            type="button"
            className="btn-kuis-edit"
            onClick={() => onEdit(kuis)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn-kuis-hapus-ikon"
            onClick={() => onMintaHapus(kuis.id)}
            title={`Hapus kuis ${kuis.judul}`}
            aria-label={`Hapus kuis ${kuis.judul}`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
            </svg>
          </button>
        </div>
      )}
    </article>
  );
}
