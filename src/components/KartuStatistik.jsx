export default function KartuStatistik({ statistik }) {
  const lebarTotal = Math.min(100, statistik.total * 10);

  const daftarKartu = [
    {
      id: 'total',
      judul: 'Total soal',
      sub: 'Informatika · Bab 3 React',
      nilai: `${statistik.total} soal`,
      lebarBar: `${lebarTotal}%`,
      kelasIkon: 'stat-ikon stat-ikon-oranye',
      kelasBar: 'stat-bar-isi stat-bar-oranye',
      kelasNilai: 'stat-nilai stat-nilai-oranye',
      icon: 'M4 5h16M4 12h16M4 19h10',
    },
    {
      id: 'direview',
      judul: 'Sudah direview',
      sub: 'Siap dipakai di game',
      nilai: `${statistik.direview} dari ${statistik.total}`,
      lebarBar: `${statistik.persenDireview}%`,
      kelasIkon: 'stat-ikon stat-ikon-mint',
      kelasBar: 'stat-bar-isi stat-bar-mint',
      kelasNilai: 'stat-nilai stat-nilai-mint',
      icon: 'M5 12l5 5L20 7',
    },
    {
      id: 'hots',
      judul: 'Soal HOTS',
      sub: 'Level C4–C6',
      nilai: `${statistik.persenHots}%`,
      lebarBar: `${statistik.persenHots}%`,
      kelasIkon: 'stat-ikon stat-ikon-biru',
      kelasBar: 'stat-bar-isi stat-bar-biru',
      kelasNilai: 'stat-nilai stat-nilai-biru',
      icon: 'M12 3l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.4 6.7 19.1l1-5.8L3.5 9.2l5.9-.9z',
    },
  ];

  return (
    <div className="grid-statistik">
      {daftarKartu.map((kartu) => (
        <div key={kartu.id} className="kartu-stat">
          <div className={kartu.kelasIkon}>
            <svg
              aria-hidden="true"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={kartu.icon} />
            </svg>
          </div>
          <div className="stat-konten">
            <div className="stat-judul">{kartu.judul}</div>
            <div className="stat-sub">{kartu.sub}</div>
            <div className="stat-bar">
              <div className={kartu.kelasBar} style={{ width: kartu.lebarBar }} />
            </div>
            <div className={kartu.kelasNilai}>{kartu.nilai}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
