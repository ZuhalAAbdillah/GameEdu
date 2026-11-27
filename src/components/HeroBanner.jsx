export default function HeroBanner({ onBuatSesi }) {
  return (
    <section className="hero-banner">
      <div className="hero-kiri">
        <h1 className="hero-judul">
          Ubah bab jadi
          <br />
          arena kelas
        </h1>
        <button type="button" className="btn-hero" onClick={onBuatSesi}>
          <span>Buat sesi game</span>
          <span className="btn-hero-panah" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </button>
      </div>

      <div className="hero-grid" aria-hidden="true">
        <span className="petak petak-a">A</span>
        <span className="petak petak-a" />
        <span className="petak petak-kosong" />
        <span className="petak petak-b">B</span>

        <span className="petak petak-kosong" />
        <span className="petak petak-bintang">★</span>
        <span className="petak petak-kosong" />
        <span className="petak petak-b" />

        <span className="petak petak-c">C</span>
        <span className="petak petak-kosong" />
        <span className="petak petak-d" />
        <span className="petak petak-d">D</span>
      </div>
    </section>
  );
}
