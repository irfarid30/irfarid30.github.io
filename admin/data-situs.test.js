// Jalankan: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { KUNCI, bacaData, rapikan, kunciAsing, tulisData, periksa, skillKeDaftar, daftarKeSkill, periksaSkill } = require("./data-situs.js");

const ASLI = fs.readFileSync(path.join(__dirname, "../data.js"), "utf8");
const dasar = tambahan => rapikan({ NAMA:"A", USERNAME:"a", ...tambahan });
const id = d => periksa(d).map(g => g.id);

test("data.js situs terbaca, sah, dan tidak punya nama asing", () => {
  const d = bacaData(ASLI);
  assert.deepEqual(Object.keys(d), KUNCI);
  assert.deepEqual(periksa(d), []);
  assert.deepEqual(periksaSkill(skillKeDaftar(d.SKILL)), []);
  assert.deepEqual(kunciAsing(ASLI), []);
});
test("tulis lalu baca menghasilkan data yang sama", () => {
  const d = bacaData(ASLI);
  assert.deepEqual(bacaData(tulisData(d)), d);
});
test("tanda kutip, baris baru, dan kode di isian tetap menjadi teks", () => {
  const nakal = 'x"; alert(1); // \\ `${1}` </script>\nbaris 2';
  assert.equal(bacaData(tulisData(dasar({ TENTANG:nakal }))).TENTANG, nakal);
});
test("bagian yang belum ada diisi nilai kosong", () => {
  const d = bacaData('const NAMA = "A";');
  assert.deepEqual([d.SERTIFIKAT, d.SKILL, d.EMAIL], [[], {}, ""]);
});
test("nama asing terdeteksi", () => assert.deepEqual(kunciAsing('const NAMA = "";\nconst HOBI = [];'), ["HOBI"]));
test("field tambahan di proyek tidak hilang", () => {
  const d = dasar({ PROYEK:[{ judul:"P", catatan:"simpan" }] });
  assert.equal(bacaData(tulisData(d)).PROYEK[0].catatan, "simpan");
});
test("nama dan username wajib", () => assert.deepEqual(id(rapikan({})), ["NAMA","USERNAME"]));
test("email salah ditolak, kosong diterima", () => {
  assert.deepEqual(id(dasar({ EMAIL:"a@b" })), ["EMAIL"]);
  assert.deepEqual(id(dasar({ EMAIL:"" })), []);
});
test("tautan berbahaya ditolak", () => {
  for (const u of ["javascript:alert(1)", "JavaScript:alert(1)", "data:text/html,x", "//jahat.example", "ada spasi.pdf"])
    assert.deepEqual(id(dasar({ CV:u })), ["CV"], u);
  for (const u of ["cv.pdf", "qa-metrics/", "https://example.com/cv.pdf"]) assert.deepEqual(id(dasar({ CV:u })), [], u);
  assert.deepEqual(id(dasar({ LINKEDIN:"linkedin.com/in/a" })), ["LINKEDIN"]);
});
test("batas bulan", () => {
  const k = (mulai, selesai) => id(dasar({ KARIER:[{ posisi:"QC", tempat:"PT", mulai, selesai }] }));
  assert.deepEqual(k("2025-01", "2025-01"), []);
  assert.deepEqual(k("2025-12", ""), []);
  assert.deepEqual(k("2025-00", ""), ["KARIER-0-mulai"]);
  assert.deepEqual(k("2025-13", ""), ["KARIER-0-mulai"]);
  assert.deepEqual(k("2025-02", "2025-01"), ["KARIER-0-selesai"]);
  assert.deepEqual(k("", ""), ["KARIER-0-mulai"]);
});
test("status proyek harus dikenal", () =>
  assert.deepEqual(id(dasar({ PROYEK:[{ judul:"P", isi:"i", status:"Ongoing" }] })), ["PROYEK-0-status"]));
test("bidang keahlian kosong atau ganda ditolak", () => {
  assert.deepEqual(periksaSkill([{ grup:"A", isi:["x"] }, { grup:" A ", isi:["y"] }, { grup:"", isi:["z"] }, { grup:"B", isi:[] }]).map(g => g.id),
    ["SKILL-1-grup","SKILL-2-grup","SKILL-3-isi"]);
  assert.deepEqual(daftarKeSkill([{ grup:"A", isi:["x"] }]), { A:["x"] });
});
