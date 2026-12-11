export default function Timer({
  sisaDetik,
  durasiAwal,
  sudahMenjawab,
  totalSiswa,
  jeda,
  onToggleJeda,
}) {
  const persen = durasiAwal > 0 ? Math.round((sisaDetik / durasiAwal) * 100) : 0;

  return (
    <div
      className="sb-kartu sb-kartu-timer"
      role="button"
      tabIndex={0}
      title={jeda ? 'Klik untuk melanjutkan waktu' : 'Klik untuk menjeda waktu (Spasi)'}
      onClick={onToggleJeda}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleJeda();
        }
      }}
    >
      <div className="sb-label-bagian">
        Sisa waktu{jeda ? ' (Dijeda)' : ''}
      </div>
      <div className="sb-angka-timer">{sisaDetik}</div>
      <div className="sb-timer-unit">detik</div>
      <div className="dolan-timer-track">
        <div className="dolan-timer-fill" style={{ width: `${persen}%` }} />
      </div>
      <div className="sb-status-jawab">
        <strong>{sudahMenjawab}</strong> dari {totalSiswa} siswa sudah menjawab
      </div>
    </div>
  );
}
