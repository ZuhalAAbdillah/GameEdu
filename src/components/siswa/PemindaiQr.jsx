import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  ekstrakKodeDariQr,
  ekstrakLoginSiswaDariQr,
} from '../../lib/qr.js';

const MAKS_SISI_DECODE = 960;

function gambarKeData(sumber, lebarAsli, tinggiAsli, canvas) {
  const skala = Math.min(1, MAKS_SISI_DECODE / Math.max(lebarAsli, tinggiAsli));
  const lebar = Math.max(1, Math.round(lebarAsli * skala));
  const tinggi = Math.max(1, Math.round(tinggiAsli * skala));
  canvas.width = lebar;
  canvas.height = tinggi;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sumber, 0, 0, lebar, tinggi);
  return {
    dataGambar: ctx.getImageData(0, 0, lebar, tinggi),
    lebar,
    tinggi,
  };
}

function ekstrakNilaiQr(teksMentah, adalahLoginSiswa) {
  return adalahLoginSiswa
    ? ekstrakLoginSiswaDariQr(teksMentah)
    : ekstrakKodeDariQr(teksMentah);
}

export default function PemindaiQr({
  mode = 'room',
  onTerpindai,
  onTutup,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const onTerpindaiRef = useRef(onTerpindai);
  const onTutupRef = useRef(onTutup);

  const [statusKamera, setStatusKamera] = useState('memuat');
  const [pesanStatus, setPesanStatus] = useState('Membuka kamera…');

  const adalahLoginSiswa = mode === 'login-siswa';

  useEffect(() => {
    onTerpindaiRef.current = onTerpindai;
  }, [onTerpindai]);

  useEffect(() => {
    onTutupRef.current = onTutup;
  }, [onTutup]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onTutupRef.current();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let aktif = true;
    let stream = null;
    let idAnimasi = 0;
    let sedangDeteksi = false;

    const detektorNative =
      typeof window !== 'undefined' && 'BarcodeDetector' in window
        ? new window.BarcodeDetector({ formats: ['qr_code'] })
        : null;

    function hentikanKamera() {
      aktif = false;
      if (idAnimasi) {
        window.cancelAnimationFrame(idAnimasi);
        idAnimasi = 0;
      }
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
    }

    async function deteksiDariVideo(video, canvas) {
      if (detektorNative) {
        try {
          const daftar = await detektorNative.detect(video);
          for (const item of daftar) {
            if (item?.rawValue) {
              const nilai = ekstrakNilaiQr(item.rawValue, adalahLoginSiswa);
              if (nilai) return nilai;
            }
          }
        } catch {
          // lanjut pakai jsQR
        }
      }

      const lebarAsli = video.videoWidth;
      const tinggiAsli = video.videoHeight;
      if (lebarAsli > 0 && tinggiAsli > 0) {
        const { dataGambar, lebar, tinggi } = gambarKeData(
          video,
          lebarAsli,
          tinggiAsli,
          canvas
        );
        const hasil = jsQR(dataGambar.data, lebar, tinggi, {
          inversionAttempts: 'attemptBoth',
        });
        if (hasil?.data) {
          return ekstrakNilaiQr(hasil.data, adalahLoginSiswa);
        }
      }

      return null;
    }

    function loopPindai() {
      if (!aktif) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (
        !sedangDeteksi &&
        video &&
        canvas &&
        video.readyState >= video.HAVE_CURRENT_DATA &&
        video.videoWidth > 0
      ) {
        sedangDeteksi = true;
        deteksiDariVideo(video, canvas)
          .then((nilai) => {
            sedangDeteksi = false;
            if (!aktif) return;
            if (nilai) {
              hentikanKamera();
              onTerpindaiRef.current(nilai, 'kamera');
              return;
            }
            idAnimasi = window.requestAnimationFrame(loopPindai);
          })
          .catch(() => {
            sedangDeteksi = false;
            if (aktif) {
              idAnimasi = window.requestAnimationFrame(loopPindai);
            }
          });
        return;
      }

      idAnimasi = window.requestAnimationFrame(loopPindai);
    }

    async function mulaiKamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!aktif) return;
        setStatusKamera('gagal');
        setPesanStatus(
          'Browser memblokir kamera live pada alamat HTTP non-HTTPS. Buka situs lewat HTTPS atau gunakan tombol Pindai dari Foto di bawah.'
        );
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (!aktif) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStatusKamera('aktif');
        setPesanStatus(
          adalahLoginSiswa
            ? 'Arahkan kamera langsung ke QR Kartu Siswa.'
            : 'Arahkan kamera langsung ke QR di layar Smartboard.'
        );
        idAnimasi = window.requestAnimationFrame(loopPindai);
      } catch {
        if (!aktif) return;
        setStatusKamera('gagal');
        setPesanStatus(
          'Izin kamera ditolak atau kamera tidak tersedia. Izinkan akses kamera di browser atau pindai lewat foto QR.'
        );
      }
    }

    mulaiKamera();

    return () => {
      hentikanKamera();
    };
  }, [adalahLoginSiswa]);

  async function handleUnggahGambarQr(e) {
    const berkas = e.target.files?.[0];
    if (!berkas) return;

    const urlObjek = URL.createObjectURL(berkas);
    const img = new Image();
    img.onload = async () => {
      try {
        if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
          try {
            const detektor = new window.BarcodeDetector({ formats: ['qr_code'] });
            const daftar = await detektor.detect(img);
            for (const item of daftar) {
              if (item?.rawValue) {
                const nilai = ekstrakNilaiQr(item.rawValue, adalahLoginSiswa);
                if (nilai) {
                  URL.revokeObjectURL(urlObjek);
                  onTerpindaiRef.current(nilai, 'gambar');
                  return;
                }
              }
            }
          } catch {
            // lanjut pakai jsQR
          }
        }

        const canvas = canvasRef.current;
        if (canvas) {
          const { dataGambar, lebar, tinggi } = gambarKeData(
            img,
            img.naturalWidth || img.width,
            img.naturalHeight || img.height,
            canvas
          );
          const hasil = jsQR(dataGambar.data, lebar, tinggi, {
            inversionAttempts: 'attemptBoth',
          });
          if (hasil?.data) {
            const nilai = ekstrakNilaiQr(hasil.data, adalahLoginSiswa);
            if (nilai) {
              URL.revokeObjectURL(urlObjek);
              onTerpindaiRef.current(nilai, 'gambar');
              return;
            }
          }
        }

        URL.revokeObjectURL(urlObjek);
        setPesanStatus(
          adalahLoginSiswa
            ? 'QR tidak terbaca atau bukan Kartu QR Login Siswa GameEdu.'
            : 'QR tidak terbaca atau bukan kode room GameEdu (6 digit).'
        );
      } catch {
        URL.revokeObjectURL(urlObjek);
        setPesanStatus('Gagal memproses gambar QR.');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(urlObjek);
      setPesanStatus('Gagal membaca berkas gambar.');
    };
    img.src = urlObjek;
    e.target.value = '';
  }

  return (
    <div
      className="modal-latar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-pemindai-qr"
      onClick={onTutup}
    >
      <div
        className="modal-pratinjau modal-pemindai"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pratinjau-kepala">
          <h2 id="judul-pemindai-qr" className="pemindai-judul">
            {adalahLoginSiswa ? 'Scan QR Kartu Siswa' : 'Scan QR Smartboard'}
          </h2>
          <button
            type="button"
            className="btn-tutup-modal"
            onClick={onTutup}
            aria-label="Tutup pemindai QR"
          >
            ×
          </button>
        </div>

        <div className="pemindai-viewport">
          <video
            ref={videoRef}
            className={
              statusKamera === 'aktif'
                ? 'pemindai-video'
                : 'pemindai-video pemindai-tersembunyi'
            }
            playsInline
            muted
            autoPlay
          />
          {statusKamera === 'aktif' && (
            <div className="pemindai-kotak-bidik" aria-hidden="true" />
          )}
          {statusKamera !== 'aktif' && (
            <div className="pemindai-fallback-ikon" aria-hidden="true">
              <svg
                width="44"
                height="44"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h3v-3" />
              </svg>
            </div>
          )}
          <canvas ref={canvasRef} className="pemindai-tersembunyi" />
        </div>

        <div className="pemindai-status" role="status">
          {pesanStatus}
        </div>

        {statusKamera === 'gagal' ? (
          <label className="btn-dolan-oranye btn-unggah-qr">
            <span>Ambil Foto / Pilih Gambar QR</span>
            <input
              id="unggah-gambar-qr"
              name="gambarQr"
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={handleUnggahGambarQr}
            />
          </label>
        ) : (
          <label className="btn-link-unggah-qr">
            <span>Atau pindai dari galeri gambar</span>
            <input
              id="unggah-gambar-qr"
              name="gambarQr"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleUnggahGambarQr}
            />
          </label>
        )}
      </div>
    </div>
  );
}
