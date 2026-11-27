export function formatKodeRoom(angkaMentah) {
  const digit = String(angkaMentah ?? '').replace(/\D/g, '').slice(0, 6);
  if (digit.length !== 6) return '';
  return `${digit.slice(0, 3)} ${digit.slice(3)}`;
}

export function buatUrlGabungRoom(kodeRoom, asalUrl = 'http://localhost:5173/') {
  const digit = String(kodeRoom ?? '').replace(/\D/g, '');
  if (!digit) return asalUrl;
  const dasar = asalUrl.split('?')[0].split('#')[0];
  return `${dasar}?room=${digit}`;
}

export function buatPayloadPairing(kodePairing) {
  const bersih = String(kodePairing ?? '').trim().toUpperCase();
  return `GAMEEDU-PAIR:${bersih}`;
}

export function buatUrlLoginSiswa(nis, pin, asalUrl = 'http://localhost:5173/') {
  const nisBersih = String(nis ?? '').trim();
  const pinBersih = String(pin ?? '').trim();
  if (!nisBersih || !pinBersih) return asalUrl;
  const dasar = asalUrl.split('?')[0].split('#')[0];
  return `${dasar}?nis=${encodeURIComponent(nisBersih)}&pin=${encodeURIComponent(pinBersih)}`;
}

export function ekstrakKodeDariQr(teksQr) {
  const teks = String(teksQr ?? '').trim();
  if (!teks) return null;

  const cocokParam = teks.match(/[?&]room=([0-9]{6})/i);
  if (cocokParam) {
    return formatKodeRoom(cocokParam[1]);
  }

  const cocokAngka = teks.match(/(\d{3})\s?(\d{3})/);
  if (cocokAngka) {
    return `${cocokAngka[1]} ${cocokAngka[2]}`;
  }

  return null;
}

export function ekstrakLoginSiswaDariQr(teksQr) {
  const teks = String(teksQr ?? '').trim();
  if (!teks) return null;

  const cocokPayload = teks.match(/^GAMEEDU-SISWA:([A-Za-z0-9_-]+):([A-Za-z0-9_-]{4,})$/i);
  if (cocokPayload) {
    return {
      nis: cocokPayload[1].trim(),
      pin: cocokPayload[2].trim(),
    };
  }

  const idxTanya = teks.indexOf('?');
  if (idxTanya !== -1) {
    const hasilUrl = bacaLoginSiswaDariUrl(teks.slice(idxTanya));
    if (hasilUrl) return hasilUrl;
  }

  return null;
}

export function bacaRoomDariUrl(searchString) {
  if (!searchString) return null;
  const params = new URLSearchParams(searchString);
  const room = params.get('room');
  if (!room) return null;
  const terformat = formatKodeRoom(room);
  return terformat || null;
}

export function bacaLoginSiswaDariUrl(searchString) {
  if (!searchString) return null;
  const params = new URLSearchParams(searchString);
  const nis = String(params.get('nis') ?? '').trim();
  const pin = String(params.get('pin') ?? '').trim();
  if (!nis || pin.length < 4) return null;
  return { nis, pin };
}
