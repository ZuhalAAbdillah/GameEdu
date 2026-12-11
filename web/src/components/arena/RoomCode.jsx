import { formatKodeRoom } from '../../hooks/useArena.js';

export default function RoomCode({
  kodeRoom,
  gelapSawah = false,
  inline = false,
}) {
  const isi = (
    <>
      <span className={gelapSawah ? 'sawah-sub' : 'sb-kode-label'}>
        Kode room
      </span>
      <span className={gelapSawah ? 'sawah-kode-angka' : 'sb-kode-angka'}>
        {formatKodeRoom(kodeRoom)}
      </span>
    </>
  );

  if (inline) return isi;

  return (
    <div className={gelapSawah ? 'sawah-kode-pill' : 'sb-kode-pill'}>
      {isi}
    </div>
  );
}
