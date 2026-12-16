export default function Leaderboard({ judul = 'Papan peringkat', daftar }) {
  return (
    <div className="sb-kartu sb-kartu-rank">
      <div className="sb-label-bagian">{judul}</div>
      {daftar.length === 0 ? (
        <div className="sb-rank-baris" style={{ opacity: 0.72, fontSize: 12.5 }}>
          <span>Belum ada peserta yang masuk.</span>
        </div>
      ) : (
        daftar.map((item, idx) => (
          <div key={item.id} className="sb-rank-baris">
            <span className="sb-rank-no">{idx + 1}</span>
            <span className="sb-rank-nama">
              {item.nama}
              {item.tereliminasi ? ' (Revival)' : ''}
            </span>
            <span className="sb-rank-poin">{item.poin}</span>
          </div>
        ))
      )}
    </div>
  );
}
