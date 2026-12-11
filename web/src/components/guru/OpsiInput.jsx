export default function OpsiInput({ opsi, onUbahTeks, onPilihKunci, hanyaBacaTeks = false }) {
  return (
    <div className="daftar-opsi">
      {opsi.map((item) => (
        <div
          key={item.huruf}
          className={item.isKunci ? 'baris-opsi baris-opsi-kunci' : 'baris-opsi'}
        >
          <span className="opsi-huruf">{item.huruf}</span>
          <input
            type="text"
            className="input-opsi"
            readOnly={hanyaBacaTeks}
            placeholder={`Teks pilihan ${item.huruf}`}
            value={item.teks}
            onChange={(e) => onUbahTeks(item.huruf, e.target.value)}
          />
          <label className="opsi-kunci-label">
            <input
              type="radio"
              name="kunciJawaban"
              checked={item.isKunci}
              onChange={() => onPilihKunci(item.huruf)}
            />
            <span>Kunci</span>
          </label>
        </div>
      ))}
    </div>
  );
}
