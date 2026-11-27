import { useState } from 'react';
import {
  TIM_SAWAH,
  nilaiPetak,
  bloomDariNilai,
  bisaDitanami,
  hitungSkorTim,
} from '../../lib/smartboard.js';

export default function TerritoryKaptenSiswa({
  papan,
  timId,
  ronde,
  poinTimDidapat,
  onGantiTim,
  onPilihPetak,
  onSelesaiModeTim,
  onKembaliBeranda,
}) {
  const [petakDipilih, setPetakDipilih] = useState(null);

  const timAktif = TIM_SAWAH.find((t) => t.id === timId) ?? TIM_SAWAH[0];
  const bolehPilihTim = ronde === 1 && poinTimDidapat === 0;
  const skorTim = hitungSkorTim(papan);
  const skorSaya = skorTim.find((t) => t.id === timAktif.id);

  let nilaiDipilih = 0;
  let judulDipilih = '';
  if (petakDipilih) {
    const [r, c] = petakDipilih.split('-').map(Number);
    nilaiDipilih = nilaiPetak(r, c);
    judulDipilih =
      nilaiDipilih === 500 ? 'Lumbung padi' : `Petak ${r + 1}·${c + 1}`;
  }

  const daftarSel = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const kunci = `${r}-${c}`;
      const pemilikId = papan[kunci];
      const pemilik = pemilikId
        ? TIM_SAWAH.find((t) => t.id === pemilikId)
        : null;
      const nilai = nilaiPetak(r, c);
      const dapatDipilih = bisaDitanami(papan, r, c, timAktif.id);
      const sedangDipilih = petakDipilih === kunci;
      const adalahLumbung = nilai === 500 && !pemilik;

      daftarSel.push({
        kunci,
        r,
        c,
        pemilik,
        nilai,
        dapatDipilih,
        sedangDipilih,
        adalahLumbung,
      });
    }
  }

  return (
    <div className="dolan-sawah">
      <div className="dolan-top-bar">
        <button
          type="button"
          className="btn-dolan-link"
          onClick={onKembaliBeranda}
        >
          ← Beranda
        </button>
        <span className="dolan-sawah-ronde">
          Ronde {ronde} · {skorSaya?.poin ?? 0} poin tim
        </span>
      </div>

      <div
        className="dolan-kapten-banner"
        style={{ background: timAktif.bg, color: timAktif.fg }}
      >
        <div>
          <div className="dolan-kapten-sub">Giliran menanam</div>
          <div className="dolan-kapten-nama">{timAktif.nama}</div>
        </div>
        <span
          className="dolan-kapten-pill"
          style={{ background: timAktif.fg, color: timAktif.bg }}
        >
          Kapten
        </span>
      </div>

      {bolehPilihTim && (
        <div className="dolan-pilih-tim">
          {TIM_SAWAH.map((t) => (
            <button
              key={t.id}
              type="button"
              className={
                t.id === timAktif.id
                  ? 'btn-tim-kecil btn-tim-kecil-aktif'
                  : 'btn-tim-kecil'
              }
              onClick={() => {
                setPetakDipilih(null);
                onGantiTim(t.id);
              }}
            >
              Tim {t.id}
            </button>
          ))}
        </div>
      )}

      <p className="dolan-kapten-ket">
        Pilih satu petak bertanda tunas yang bersebelahan dengan sawah timmu.
      </p>

      <div className="dolan-sawah-bingkai">
        <div
          className="dolan-sawah-grid"
          role="grid"
          aria-label="Papan sawah"
        >
          {daftarSel.map((sel) => {
            let kelas = 'dolan-sawah-sel ';
            if (sel.pemilik) kelas += 'sawah-sel-padi';
            else if (sel.nilai === 500) kelas += 'sawah-sel-emas';
            else kelas += 'sawah-sel-air';

            if (sel.sedangDipilih) kelas += ' dolan-sawah-dipilih';
            else if (sel.dapatDipilih) kelas += ' dolan-sawah-tunas';

            return (
              <button
                key={sel.kunci}
                type="button"
                disabled={!sel.dapatDipilih}
                className={kelas}
                style={
                  sel.pemilik
                    ? { boxShadow: `inset 0 0 0 3px ${sel.pemilik.bg}` }
                    : undefined
                }
                aria-label={`Petak baris ${sel.r + 1} kolom ${sel.c + 1}, ${sel.nilai} poin`}
                onClick={() => setPetakDipilih(sel.kunci)}
              >
                {sel.pemilik && (
                  <span
                    className="dolan-sawah-bendera"
                    style={{
                      background: sel.pemilik.bg,
                      color: sel.pemilik.fg,
                    }}
                  >
                    {sel.pemilik.id}
                  </span>
                )}
                {sel.adalahLumbung && (
                  <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 48 48"
                    fill="none"
                    stroke="#4A2F0E"
                    strokeWidth="4"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  >
                    <path d="M6 22L24 8l18 14" />
                    <path d="M11 19v21h26V19" />
                    <path d="M19 40V29h10v11" />
                  </svg>
                )}
                {sel.dapatDipilih && !sel.sedangDipilih && !sel.adalahLumbung && (
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#FFF6D6"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 21v-9" />
                    <path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z" />
                    <path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z" />
                  </svg>
                )}
                <span
                  className={
                    sel.nilai === 500 && !sel.pemilik
                      ? 'dolan-sawah-nilai dolan-sawah-nilai-emas'
                      : 'dolan-sawah-nilai'
                  }
                >
                  {sel.nilai}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {petakDipilih && (
        <div className="dolan-sawah-info">
          {judulDipilih} · {nilaiDipilih} poin · soal level{' '}
          <strong>{bloomDariNilai(nilaiDipilih)}</strong>
        </div>
      )}

      <div className="dolan-spacer" />

      <button
        type="button"
        disabled={!petakDipilih}
        className={
          petakDipilih ? 'btn-dolan-tanami' : 'btn-dolan-tanami btn-dolan-tanami-off'
        }
        onClick={() =>
          onPilihPetak({
            kunci: petakDipilih,
            judul: judulDipilih,
            nilai: nilaiDipilih,
          })
        }
      >
        {petakDipilih ? `Tanami ${judulDipilih.toLowerCase()}` : 'Pilih petak dulu'}
      </button>

      {poinTimDidapat > 0 && (
        <button
          type="button"
          className="btn-dolan-qr"
          onClick={onSelesaiModeTim}
        >
          Selesai &amp; simpan (+{poinTimDidapat} poin)
        </button>
      )}
    </div>
  );
}
