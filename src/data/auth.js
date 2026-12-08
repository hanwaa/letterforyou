// Kunci akses dashboard. Sengaja TIDAK diambil dari env build (VITE_*),
// karena semua variabel VITE_ ikut ter-bundle ke JS publik. Kunci diketik
// di dashboard dan hanya disimpan di sessionStorage tab ini.

const STORAGE_KEY = 'letterforyou:dashboard-key'
export const UNAUTHORIZED_EVENT = 'letterforyou:unauthorized'

export function getKey() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export function setKey(key) {
  try {
    sessionStorage.setItem(STORAGE_KEY, key)
  } catch {
    // sessionStorage tidak tersedia (mis. mode privat yang ketat): kunci hanya
    // berlaku sampai halaman dimuat ulang.
  }
}

export function clearKey() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // abaikan
  }
}

// fetch ke Worker dengan header Authorization. Kalau Worker menjawab 401,
// kunci dihapus dan dashboard diminta menampilkan form kunci lagi.
export async function authFetch(url, init = {}) {
  const res = await fetch(url, {
    ...init,
    headers: { ...(init.headers || {}), Authorization: `Bearer ${getKey()}` },
  })
  if (res.status === 401) {
    clearKey()
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    throw new Error('Kunci akses salah. Masukkan lagi.')
  }
  return res
}
