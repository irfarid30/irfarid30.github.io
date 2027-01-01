// Logika perhitungan, dipisah dari tampilan supaya mudah diuji.
const MAKS = 999999999;

// Mengembalikan { nilai } atau { galat }
function bacaAngka(teks) {
  const t = String(teks).trim();
  if (t === "") return { galat: "Wajib diisi." };
  if (/^-\d+$/.test(t)) return { galat: "Tidak boleh negatif." };
  if (/^\d+([.,]\d+)+$/.test(t)) return { galat: "Tulis bilangan bulat tanpa titik atau koma." };
  if (!/^\d+$/.test(t)) return { galat: "Hanya boleh angka." };
  const nilai = Number(t);
  return nilai > MAKS ? { galat: "Maksimal 999999999." } : { nilai };
}

// null berarti tidak bisa dihitung karena pembaginya nol
const bagi = (a, b, kali) => b === 0 ? null : a / b * kali;

const hitungDRE = (sebelum, sesudah) => bagi(sebelum, sebelum + sesudah, 100);
const hitungLeakage = (sebelum, sesudah) => bagi(sesudah, sebelum + sesudah, 100);
const hitungDensity = (sebelum, sesudah, baris) => bagi(sebelum + sesudah, baris, 1000);
const hitungPassRate = (lulus, gagal) => bagi(lulus, lulus + gagal, 100);

if (typeof module !== "undefined")
  module.exports = { bacaAngka, hitungDRE, hitungLeakage, hitungDensity, hitungPassRate };
