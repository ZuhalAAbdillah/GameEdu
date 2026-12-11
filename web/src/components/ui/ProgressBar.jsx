export default function ProgressBar({ persen = 0, warna = 'biru' }) {
  const aman = Math.max(0, Math.min(100, Number(persen) || 0));
  return (
    <div className="stat-bar">
      <div
        className={`stat-bar-isi stat-bar-${warna}`}
        style={{ width: `${aman}%` }}
      />
    </div>
  );
}
