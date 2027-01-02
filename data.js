// ===== DATA PORTOFOLIO =====
// Bisa diubah lewat halaman /admin/ atau langsung di file ini.
// Nilai yang dikosongkan ("") otomatis tidak ditampilkan di web.
const NAMA = "Irfan Farid";
const USERNAME = "irfarid30";
const EMAIL = "";                  // contoh: "nama@gmail.com"
const LINKEDIN = "";               // link profil LinkedIn
const LOKASI = "";                 // contoh: "Jakarta, Indonesia"
const STATUS = "";                 // contoh: "Terbuka untuk peluang kerja baru"
const FOTO = "";                   // contoh: "foto.jpg"
const CV = "";                     // contoh: "cv.pdf"
const TENTANG = "Saya bekerja sebagai Software Quality Control. Di sini saya mengumpulkan tool pengujian yang saya buat, lengkap dengan cara saya mengujinya.";

// Formatnya sama dengan KARIER, tetapi memakai "program" dan tanpa "jenis".
const PENDIDIKAN = [
  // { program:"S1 Teknik Informatika", tempat:"Nama Kampus", lokasi:"Jakarta", mulai:"2019-08", selesai:"2023-07", poin:[] },
];

const SERTIFIKAT = [
  // { nama:"Nama Sertifikat", penerbit:"Nama Penerbit", tanggal:"2025-07", tautan:"https://..." },
];

// Tulis hanya yang benar-benar dikuasai. Hapus tanda // untuk mengaktifkan.
const SKILL = {
  "Manual Testing": ["Test Case Design", "Boundary Value Analysis", "Bug Reporting"],
  // "API Testing": ["Postman"],
  // "Automation": ["Playwright"],
  // "Tools": ["Git", "SQL"],
};

// Riwayat kerja, magang, atau organisasi; urutkan dari yang terbaru.
// Bagian Karier baru muncul di web setelah ada isinya. Hapus tanda // untuk mengaktifkan.
// mulai dan selesai ditulis "tahun-bulan"; selesai:"" berarti masih berjalan.
const KARIER = [
  // { posisi:"Software QC", tempat:"Nama Perusahaan", lokasi:"Jakarta", jenis:"Penuh waktu",
  //   mulai:"2025-07", selesai:"",
  //   poin:["Menyusun test case untuk modul pembayaran."] },
];

// status: "Selesai", "Dikerjakan", atau "Direncanakan"
const PROYEK = [
  { judul:"Kalkulator Metrik QA", status:"Selesai", tag:["JavaScript","Unit Test"],
    isi:"Menghitung DRE, defect leakage, defect density, dan pass rate.",
    logo:"", banner:"qa-metrics/banner.png",
    detail:"proyek-qa-metrics.html", demo:"qa-metrics/",
    kode:"https://github.com/irfarid30/irfarid30.github.io/tree/HEAD/qa-metrics" },
  { judul:"Generator Boundary Value", status:"Direncanakan", tag:["JavaScript"],
    isi:"Membuat test data nilai batas dari min dan maks.",
    logo:"", banner:"", detail:"", demo:"", kode:"" },
  { judul:"Automation Playwright", status:"Direncanakan", tag:["Playwright"],
    isi:"Pengujian otomatis alur utama aplikasi.",
    logo:"", banner:"", detail:"", demo:"", kode:"" },
  { judul:"Weighted-Risk-Prioritization-Analyzer", status:"Dikerjakan", tag:["Playwright"],
    isi:"Pengujian otomatis alur utama aplikasi.",
    logo:"", banner:"", detail:"", demo:"", kode:"" },
];
