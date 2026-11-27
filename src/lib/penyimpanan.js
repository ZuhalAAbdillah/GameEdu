export function muatData(kunci, nilaiBawaan) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return nilaiBawaan;
    }
    const mentah = window.localStorage.getItem(kunci);
    if (mentah === null) return nilaiBawaan;
    return JSON.parse(mentah);
  } catch {
    return nilaiBawaan;
  }
}

export function simpanData(kunci, nilai) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch {
    // Abaikan jika penyimpanan browser penuh atau dibatasi
  }
}
