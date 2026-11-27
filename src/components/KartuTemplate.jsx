export default function KartuTemplate({ daftarTemplate, onPakaiTemplate }) {
  const tersedia = daftarTemplate.filter((item) => item.tersedia);

  return (
    <div className="kolom-template">
      {tersedia.map((item) => (
        <div key={item.id} className="kartu-template">
          <div className={`template-thumb ${item.warnaKelas}`}>{item.kode}</div>
          <div className="template-info">
            <div className="template-nama">{item.nama}</div>
            <div className="template-desc">{item.deskripsi}</div>
            <button
              type="button"
              className="btn-pakai"
              onClick={() => onPakaiTemplate(item.id)}
            >
              Pakai
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
