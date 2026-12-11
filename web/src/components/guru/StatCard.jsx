import { Link } from 'react-router-dom';
import ProgressBar from '../ui/ProgressBar.jsx';

export default function StatCard({
  judul,
  sub,
  nilai,
  warna = 'biru',
  persen = 0,
  ikon,
  to,
}) {
  const isi = (
    <>
      <div className={`stat-ikon stat-ikon-${warna}`} aria-hidden="true">
        {ikon}
      </div>
      <div className="stat-konten">
        <div className="stat-judul">{judul}</div>
        <div className="stat-sub">{sub}</div>
        <ProgressBar persen={persen} warna={warna} />
        <div className={`stat-nilai stat-nilai-${warna}`}>{nilai}</div>
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="kartu-stat kartu-stat-tautan">
        {isi}
      </Link>
    );
  }

  return <div className="kartu-stat">{isi}</div>;
}
