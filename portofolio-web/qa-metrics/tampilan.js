const angka = n => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });

const METRIK = [
  { nama:"Defect Removal Efficiency (DRE)", butuh:["sebelum","sesudah"], hitung:hitungDRE, satuan:"%",
    rumus:"bug sebelum rilis ÷ total bug × 100", arti:"Porsi bug yang tertangkap sebelum sampai ke pengguna. Makin tinggi makin baik.", nol:"Belum ada bug yang tercatat." },
  { nama:"Defect Leakage", butuh:["sebelum","sesudah"], hitung:hitungLeakage, satuan:"%",
    rumus:"bug sesudah rilis ÷ total bug × 100", arti:"Porsi bug yang lolos ke pengguna. Makin rendah makin baik.", nol:"Belum ada bug yang tercatat." },
  { nama:"Defect Density", butuh:["sebelum","sesudah","baris"], hitung:hitungDensity, satuan:" bug per 1.000 baris",
    rumus:"total bug ÷ baris kode × 1.000", arti:"Berguna untuk membandingkan modul yang ukurannya berbeda.", nol:"Jumlah baris kode tidak boleh nol." },
  { nama:"Pass Rate", butuh:["lulus","gagal"], hitung:hitungPassRate, satuan:"%",
    rumus:"test lulus ÷ test dijalankan × 100", arti:"Porsi test case yang lulus dari semua yang dijalankan.", nol:"Belum ada test yang dijalankan." },
];

function perbarui() {
  const data = {};
  document.querySelectorAll(".form input").forEach(i => {
    const { nilai, galat } = bacaAngka(i.value);
    data[i.id] = nilai;
    i.setAttribute("aria-invalid", !!galat);
    $("g-" + i.id).textContent = galat || "";
  });
  $("hasil").replaceChildren(...METRIK.map(m => {
    const nilai = m.butuh.map(k => data[k]);
    const sah = nilai.every(v => v !== undefined);
    const h = sah ? m.hitung(...nilai) : null;
    const kotak = el("div", { className:"kotak" });
    kotak.append(
      el("span", { textContent:m.nama }),
      el("strong", { textContent:h === null ? "–" : angka(h) + m.satuan }),
      el("small", { textContent:!sah ? "Perbaiki isian yang ditandai." : h === null ? m.nol : m.arti }),
      el("small", { textContent:"Rumus: " + m.rumus }));
    return kotak;
  }));
}
document.querySelector(".form").addEventListener("input", perbarui);
perbarui();
