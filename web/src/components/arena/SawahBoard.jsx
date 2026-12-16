import SawahPlot from './SawahPlot.jsx';
import { TIM } from '../../theme/tokens.js';
import { nilaiPetak, bisaDitanami } from '../../hooks/useArena.js';

export default function SawahBoard({
  papan,
  idTimGiliran,
  petakTerpilih,
  selesai,
  readOnly = false,
  onPilihPetak,
}) {
  const daftarSel = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const kunci = `${r}-${c}`;
      const pemilikId = papan[kunci];
      const pemilik = pemilikId ? TIM[pemilikId] ?? null : null;
      const nilai = nilaiPetak(r, c);
      const dapatDipilih = !selesai && bisaDitanami(papan, r, c, idTimGiliran);
      daftarSel.push({
        kunci,
        r,
        c,
        pemilik,
        nilai,
        dapatDipilih,
        interaktif: dapatDipilih && !readOnly,
        sedangDipilih: petakTerpilih === kunci,
        adalahLumbung: nilai === 500 && !pemilik,
      });
    }
  }

  return (
    <div className="sawah-papan-bingkai">
      <div className="sawah-papan" role="grid" aria-label="Papan sawah 5 kali 5">
        {daftarSel.map((sel) => (
          <SawahPlot key={sel.kunci} sel={sel} onPilih={onPilihPetak} />
        ))}
      </div>
    </div>
  );
}
