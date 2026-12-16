export default function SawahPlot({ sel, onPilih }) {
  let kelasSel = 'sawah-sel ';
  if (sel.pemilik) kelasSel += 'sawah-sel-padi';
  else if (sel.nilai === 500) kelasSel += 'sawah-sel-emas';
  else kelasSel += 'sawah-sel-air';

  if (sel.sedangDipilih) kelasSel += ' sawah-sel-dipilih';
  else if (sel.dapatDipilih) kelasSel += ' sawah-sel-tunas';

  return (
    <button
      type="button"
      disabled={!sel.interaktif}
      className={kelasSel}
      style={
        sel.pemilik
          ? { boxShadow: `inset 0 0 0 4px ${sel.pemilik.bg}` }
          : undefined
      }
      aria-label={`Petak baris ${sel.r + 1} kolom ${sel.c + 1}, ${sel.nilai} poin${sel.pemilik ? `, milik Tim ${sel.pemilik.nama}` : ''}`}
      onClick={() => {
        if (sel.interaktif && typeof onPilih === 'function') onPilih(sel.kunci);
      }}
    >
      {sel.pemilik && (
        <span
          className="sawah-bendera"
          style={{ background: sel.pemilik.bg, color: sel.pemilik.fg }}
        >
          {sel.pemilik.id}
        </span>
      )}

      {sel.adalahLumbung && (
        <svg
          aria-hidden="true"
          width="34"
          height="34"
          viewBox="0 0 48 48"
          fill="none"
          stroke="#4A2F0E"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M6 22L24 8l18 14" />
          <path d="M11 19v21h26V19" />
          <path d="M19 40V29h10v11" />
          <path d="M24 29v11" />
        </svg>
      )}

      {sel.dapatDipilih && !sel.sedangDipilih && !sel.adalahLumbung && (
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFF6D6"
          strokeWidth="2.2"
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
            ? 'sawah-nilai sawah-nilai-emas'
            : 'sawah-nilai'
        }
      >
        {sel.nilai === 500 ? 'Lumbung 500' : sel.nilai}
      </span>
    </button>
  );
}
