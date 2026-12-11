import { WARNA_OPSI } from '../../theme/tokens.js';

export default function OptionTile({ opsi, jawabanTerbuka }) {
  const benar = Boolean(opsi.isKunci);
  const redup = jawabanTerbuka && !benar;

  return (
    <div
      className={`sb-tile-opsi ${WARNA_OPSI[opsi.huruf] ?? 'dolan-btn-a'} ${jawabanTerbuka && benar ? 'sb-tile-benar' : ''} ${redup ? 'dolan-btn-redup' : ''}`}
    >
      <span className="sb-tile-huruf">{opsi.huruf}</span>
      <span className="sb-tile-teks">{opsi.teks}</span>
      {jawabanTerbuka && benar && (
        <span className="pratinjau-tanda-benar">Kunci ✓</span>
      )}
    </div>
  );
}
