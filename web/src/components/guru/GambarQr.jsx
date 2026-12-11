import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function GambarQr({
  nilai,
  ukuran = 200,
  label = 'Kode QR',
  onSiapUrl,
}) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let aktif = true;
    QRCode.toDataURL(nilai, {
      width: ukuran,
      margin: 2,
      color: {
        dark: '#0F1230',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!aktif) return;
        setDataUrl(url);
        if (onSiapUrl) onSiapUrl(url);
      })
      .catch(() => {
        if (aktif) setDataUrl('');
      });

    return () => {
      aktif = false;
    };
  }, [nilai, ukuran, onSiapUrl]);

  if (!dataUrl) {
    return (
      <div
        className="qr-placeholder"
        style={{ width: ukuran, height: ukuran }}
        aria-label="Membuat kode QR"
      >
        Memuat QR…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={label}
      width={ukuran}
      height={ukuran}
      className="qr-gambar"
    />
  );
}
