import { Fragment, useState } from 'react';

function kelasPillBloom(bloom) {
  if (bloom === 'C1' || bloom === 'C2') return 'pill-bloom-kecil badge-oranye';
  if (bloom === 'C3') return 'pill-bloom-kecil badge-mint';
  return 'pill-bloom-kecil badge-biru';
}

function labelTipe(tipe) {
  if (tipe === 'pilihan_ganda') return 'Pilihan ganda';
  if (tipe === 'benar_salah') return 'Benar/salah';
  return 'Isian singkat';
}

export default function SoalTable({ daftarSoal, onEdit, onHapus }) {
  const [idTerbuka, setIdTerbuka] = useState(null);
  const [idKonfirmasiHapus, setIdKonfirmasiHapus] = useState(null);

  if (daftarSoal.length === 0) {
    return (
      <p className="teks-kosong">
        Belum ada butir soal yang cocok. Klik &ldquo;+ Tambah soal ke kuis&rdquo; atau ubah filter.
      </p>
    );
  }

  return (
    <div className="tabel-bungkus">
      <table className="tabel-desain">
        <thead>
          <tr>
            <th style={{ width: 48 }}>No</th>
            <th>Soal</th>
            <th style={{ width: 88 }}>Bloom</th>
            <th style={{ width: 130 }}>Tipe</th>
            <th style={{ width: 88 }}>Durasi</th>
            <th style={{ width: 130 }} aria-label="Aksi" />
          </tr>
        </thead>
        <tbody>
          {daftarSoal.map((item, idx) => {
            const terbuka = idTerbuka === item.id;
            const sedangKonfirmasi = idKonfirmasiHapus === item.id;

            return (
              <Fragment key={item.id}>
                <tr className={terbuka ? 'baris-soal-terbuka' : undefined}>
                  <td className="kolom-nomor">{idx + 1}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-teks-soal-tabel"
                      onClick={() =>
                        setIdTerbuka((prev) => (prev === item.id ? null : item.id))
                      }
                      title="Klik untuk lihat opsi jawaban & pembahasan"
                    >
                      <span>{item.teks}</span>
                    </button>
                  </td>
                  <td>
                    <span className={kelasPillBloom(item.bloom)}>{item.bloom}</span>
                  </td>
                  <td className="kolom-sekunder">{labelTipe(item.tipe)}</td>
                  <td className="kolom-sekunder">{item.durasiDetik} dtk</td>
                  <td>
                    {sedangKonfirmasi ? (
                      <div className="tabel-aksi-baris">
                        <button
                          type="button"
                          className="tautan-aksi-hapus"
                          onClick={() => {
                            setIdKonfirmasiHapus(null);
                            onHapus(item.id);
                          }}
                        >
                          Ya, hapus
                        </button>
                        <button
                          type="button"
                          className="tautan-aksi-batal"
                          onClick={() => setIdKonfirmasiHapus(null)}
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <div className="tabel-aksi-baris">
                        <button
                          type="button"
                          className="tautan-aksi-edit"
                          onClick={() => onEdit(item.id)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="tautan-aksi-hapus"
                          onClick={() => setIdKonfirmasiHapus(item.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </td>
                </tr>

                {terbuka && (
                  <tr className="baris-pratinjau-soal">
                    <td colSpan={6}>
                      <div className="pratinjau-soal-kotak">
                        {item.tipe === 'isian' ? (
                          <div className="pratinjau-kunci">
                            <strong>Kunci jawaban:</strong> {item.kunciIsian || '-'}
                          </div>
                        ) : (
                          <div className="pratinjau-opsi-grid">
                            {(item.opsi ?? []).map((o) => (
                              <div
                                key={o.id ?? o.huruf}
                                className={
                                  o.isKunci
                                    ? 'pratinjau-opsi pratinjau-opsi-benar'
                                    : 'pratinjau-opsi'
                                }
                              >
                                <span className="pratinjau-huruf">{o.huruf}</span>
                                <span>{o.teks}</span>
                                {o.isKunci && (
                                  <span className="pratinjau-tag-kunci">Kunci</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        {item.pembahasan && (
                          <div className="pratinjau-bahas">
                            <strong>Pembahasan:</strong> {item.pembahasan}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
