export default function StatusBadge({ status }) {
  const peta = {
    siap: { label: 'Siap', kelas: 'pill-sesi pill-sesi-aktif' },
    draf: { label: 'Draf', kelas: 'pill-sesi pill-sesi-selesai' },
    berlangsung: { label: 'Berlangsung', kelas: 'pill-sesi pill-sesi-aktif' },
    terjadwal: { label: 'Terjadwal', kelas: 'pill-sesi pill-sesi-siap' },
    selesai: { label: 'Selesai', kelas: 'pill-sesi pill-sesi-selesai' },
  };
  const info = peta[status] ?? { label: status, kelas: 'pill-sesi pill-sesi-selesai' };
  return <span className={info.kelas}>{info.label}</span>;
}
