import { useEffect } from 'react';

const WARNA_OPSI = {
  A: 'pratinjau-opsi-a',
  B: 'pratinjau-opsi-b',
  C: 'pratinjau-opsi-c',
  D: 'pratinjau-opsi-d',
};

export default function PratinjauSoal({ soal, onEdit, onTutup }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onTutup();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTutup]);

  if (!soal) return null;

  return (
    <div
      className="modal-latar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-pratinjau"
      onClick={onTutup}
    >
      <div className="modal-pratinjau" onClick={(e) => e.stopPropagation()}>
        <div className="pratinjau-kepala">
          <div className="pratinjau-meta-pill">
            <span>{soal.mapel}</span>
            <span>·</span>
            <span>{soal.bloom}</span>
            <span>·</span>
            <span>{soal.durasi} detik</span>
          </div>
          <button
            type="button"
            className="btn-tutup-modal"
            onClick={onTutup}
            aria-label="Tutup pratinjau"
          >
            ×
          </button>
        </div>

        <div className="pratinjau-layar-soal">
          <div className="pratinjau-sub">{soal.bab} · {soal.tipe}</div>
          <h2 id="judul-pratinjau" className="pratinjau-teks">
            {soal.teks}
          </h2>
        </div>

        {soal.tipe === 'Isian singkat' ? (
          <div className="pratinjau-isian">
            <div className="pratinjau-label-kunci">Kunci jawaban benar</div>
            <div className="pratinjau-nilai-kunci">{soal.kunci}</div>
          </div>
        ) : (
          <div className="pratinjau-grid-opsi">
            {soal.opsi.map((o) => {
              const benar = soal.kunci === o.huruf;
              return (
                <div
                  key={o.huruf}
                  className={`pratinjau-tile ${WARNA_OPSI[o.huruf] ?? 'pratinjau-opsi-a'} ${benar ? 'pratinjau-tile-kunci' : ''}`}
                >
                  <div className="pratinjau-tile-atas">
                    <span className="pratinjau-huruf">{o.huruf}</span>
                    {benar && <span className="pratinjau-tanda-benar">Kunci ✓</span>}
                  </div>
                  <div className="pratinjau-isi-opsi">{o.teks}</div>
                </div>
              );
            })}
          </div>
        )}

        {soal.pembahasan && (
          <div className="pratinjau-pembahasan">
            <div className="pratinjau-label-bahas">Pembahasan</div>
            <p className="pratinjau-teks-bahas">{soal.pembahasan}</p>
          </div>
        )}

        <div className="pratinjau-aksi">
          <button type="button" className="btn-batal-gelap" onClick={onTutup}>
            Tutup
          </button>
          <button
            type="button"
            className="btn-smartboard"
            onClick={() => onEdit(soal.id)}
          >
            Edit soal ini
          </button>
        </div>
      </div>
    </div>
  );
}
