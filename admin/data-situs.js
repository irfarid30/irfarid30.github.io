// Logika halaman admin tanpa DOM, supaya bisa diuji dengan node --test.
const KUNCI = ["NAMA","USERNAME","EMAIL","LINKEDIN","LOKASI","STATUS","FOTO","CV","TENTANG","KARIER","PENDIDIKAN","SERTIFIKAT","SKILL","PROYEK"];
const DAFTAR = ["KARIER","PENDIDIKAN","SERTIFIKAT","PROYEK"];
const STATUS_PROYEK = ["Selesai","Dikerjakan","Direncanakan"];

// Membaca isi data.js menjadi objek. Bagian yang belum ada diisi nilai kosong.
function bacaData(teks) {
  const ambil = KUNCI.map(k => `${k}: typeof ${k} === "undefined" ? undefined : ${k}`).join(",");
  const d = new Function(`${teks}\n;return {${ambil}};`)();
  return rapikan(d);
}
function rapikan(d) {
  const hasil = {};
  KUNCI.forEach(k => hasil[k] = structuredClone(d[k] ?? (DAFTAR.includes(k) ? [] : k === "SKILL" ? {} : "")));
  return hasil;
}

// Nama lain yang dideklarasikan di data.js; akan hilang jika file ditulis ulang.
function kunciAsing(teks) {
  return [...teks.matchAll(/^(?:const|let|var|function|class)\s+([\w$]+)/gm)].map(m => m[1]).filter(k => !KUNCI.includes(k));
}

function tulisData(d) {
  const nilai = k => `const ${k} = ${JSON.stringify(d[k], null, 2)};`;
  return `// ===== DATA PORTOFOLIO =====
// Bisa diubah lewat halaman /admin/ atau langsung di file ini.
// Nilai yang dikosongkan ("" atau []) otomatis tidak ditampilkan di web.
${["NAMA","USERNAME","EMAIL","LINKEDIN","LOKASI","STATUS","FOTO","CV","TENTANG"].map(nilai).join("\n")}

// KARIER dan PENDIDIKAN: urutkan dari yang terbaru.
// mulai dan selesai ditulis "tahun-bulan"; selesai "" berarti masih berjalan.
${nilai("KARIER")}

${nilai("PENDIDIKAN")}

${nilai("SERTIFIKAT")}

// Tulis hanya yang benar-benar dikuasai.
${nilai("SKILL")}

// status: "Selesai", "Dikerjakan", atau "Direncanakan"
${nilai("PROYEK")}
`;
}

const bulanSah = s => /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
const emailSah = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
function webSah(s) {
  try { return ["http:","https:"].includes(new URL(s).protocol) && !/\s/.test(s); } catch { return false; }
}
// alamat web lengkap, atau path di dalam situs seperti "cv.pdf"
const tautanSah = s => webSah(s) || (!/^[a-z][a-z\d+.-]*:/i.test(s) && !/^[\\/]{2}|\s/.test(s));

// Mengembalikan daftar { id, pesan }; id sama dengan id isian di formulir.
function periksa(d) {
  const galat = [];
  const tolak = (id, pesan) => galat.push({ id, pesan });
  const wajib = (id, nilai) => { if (!String(nilai ?? "").trim()) tolak(id, "Wajib diisi."); };
  const cek = (id, nilai, sah, pesan) => { if (nilai && !sah(nilai)) tolak(id, pesan); };
  const WEB = "Tulis alamat lengkap, diawali https://";
  const TAUTAN = "Tulis alamat https:// atau nama file di situs, tanpa spasi.";
  const BULAN = "Tulis tahun-bulan, contoh 2025-07.";

  wajib("NAMA", d.NAMA);
  wajib("USERNAME", d.USERNAME);
  cek("USERNAME", d.USERNAME, s => /^[a-z\d-]+$/i.test(s), "Hanya huruf, angka, dan tanda hubung.");
  cek("EMAIL", d.EMAIL, emailSah, "Format email belum benar.");
  cek("LINKEDIN", d.LINKEDIN, webSah, WEB);
  cek("FOTO", d.FOTO, tautanSah, TAUTAN);
  cek("CV", d.CV, tautanSah, TAUTAN);

  for (const [k, judul] of [["KARIER","posisi"],["PENDIDIKAN","program"]]) d[k].forEach((x, i) => {
    const id = f => `${k}-${i}-${f}`;
    wajib(id(judul), x[judul]);
    wajib(id("tempat"), x.tempat);
    wajib(id("mulai"), x.mulai);
    cek(id("mulai"), x.mulai, bulanSah, BULAN);
    cek(id("selesai"), x.selesai, bulanSah, BULAN);
    if (bulanSah(x.mulai || "") && bulanSah(x.selesai || "") && x.selesai < x.mulai) tolak(id("selesai"), "Tidak boleh sebelum bulan mulai.");
  });
  d.SERTIFIKAT.forEach((x, i) => {
    wajib(`SERTIFIKAT-${i}-nama`, x.nama);
    cek(`SERTIFIKAT-${i}-tanggal`, x.tanggal, bulanSah, BULAN);
    cek(`SERTIFIKAT-${i}-tautan`, x.tautan, webSah, WEB);
  });
  d.PROYEK.forEach((x, i) => {
    const id = f => `PROYEK-${i}-${f}`;
    wajib(id("judul"), x.judul);
    wajib(id("isi"), x.isi);
    if (!STATUS_PROYEK.includes(x.status)) tolak(id("status"), "Pilih salah satu status.");
    ["detail","demo","kode","banner","logo"].forEach(f => cek(id(f), x[f], tautanSah, TAUTAN));
  });
  return galat;
}

// Keahlian diedit sebagai daftar supaya bisa diurutkan, lalu disimpan sebagai objek.
const skillKeDaftar = o => Object.entries(o).map(([grup, isi]) => ({ grup, isi }));
const daftarKeSkill = a => Object.fromEntries(a.map(({ grup, isi }) => [grup.trim(), isi]));
function periksaSkill(a) {
  return a.flatMap(({ grup, isi }, i) => {
    const nama = grup.trim();
    if (!nama) return [{ id:`SKILL-${i}-grup`, pesan:"Wajib diisi." }];
    if (a.findIndex(x => x.grup.trim() === nama) !== i) return [{ id:`SKILL-${i}-grup`, pesan:"Nama bidang sudah dipakai." }];
    return isi.length ? [] : [{ id:`SKILL-${i}-isi`, pesan:"Isi minimal satu keahlian." }];
  });
}

if (typeof module !== "undefined") module.exports = { KUNCI, bacaData, rapikan, kunciAsing, tulisData, periksa, skillKeDaftar, daftarKeSkill, periksaSkill };
