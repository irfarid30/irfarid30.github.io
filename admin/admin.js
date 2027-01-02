// Token GitHub hanya disimpan di variabel ini dan hilang saat halaman ditutup.
let token = "";
const REPO = "irfarid30/irfarid30.github.io", CABANG = "main";

const teksSitus = await fetch(alamat("data.js"), { cache:"no-store" }).then(r => r.text());
let asal = { teks:teksSitus, sha:"" }; // versi data.js yang menjadi dasar formulir
let d, skill, berkas = new Map();      // berkas: path -> { base64, url } yang belum disimpan
let berubah = false, sudahDiperiksa = false, sibuk = false;

const F = (kunci, label, opsi={}) => ({ kunci, label, ...opsi });
const PROFIL = [
  F("NAMA", "Nama lengkap"), F("USERNAME", "Username GitHub"),
  F("LOKASI", "Lokasi", { contoh:"Jakarta, Indonesia" }), F("STATUS", "Status kerja", { contoh:"Terbuka untuk peluang kerja baru" }),
  F("EMAIL", "Email publik", { jenis:"email" }), F("LINKEDIN", "LinkedIn", { jenis:"url", contoh:"https://www.linkedin.com/in/..." }),
  F("TENTANG", "Tentang saya", { jenis:"panjang" }),
  F("FOTO", "Foto", { jenis:"gambar", nama:() => "foto", bantu:"Paling bagus berbentuk persegi." }),
  F("CV", "CV (PDF)", { jenis:"pdf", nama:() => "cv", bantu:"Siapa pun bisa mengunduhnya, dan versi lama tetap ada di riwayat repo. Hapus alamat rumah, NIK, dan nomor telepon dulu." }),
];
const waktu = [F("mulai", "Mulai", { jenis:"month" }), F("selesai", "Selesai", { jenis:"month", bantu:"Kosongkan jika masih berjalan." })];
const nama = (x, jenis) => "gambar/" + ((x.judul || "proyek").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "proyek") + "-" + jenis;
const BAGIAN = [
  { kunci:"KARIER", judul:"Karier", satuan:"karier", utama:"posisi", baru:{ posisi:"", tempat:"", lokasi:"", jenis:"", mulai:"", selesai:"", poin:[] },
    isian:[F("posisi", "Posisi"), F("tempat", "Perusahaan atau organisasi"), F("lokasi", "Kota"), F("jenis", "Jenis", { contoh:"Penuh waktu, magang, kontrak" }), ...waktu, F("poin", "Tugas dan hasil", { jenis:"baris", bantu:"Satu poin per baris." })] },
  { kunci:"PENDIDIKAN", judul:"Pendidikan", satuan:"pendidikan", utama:"program", baru:{ program:"", tempat:"", lokasi:"", mulai:"", selesai:"", poin:[] },
    isian:[F("program", "Jenjang dan jurusan", { contoh:"S1 Teknik Informatika" }), F("tempat", "Sekolah atau kampus"), F("lokasi", "Kota"), ...waktu, F("poin", "Catatan", { jenis:"baris", bantu:"Satu poin per baris." })] },
  { kunci:"SERTIFIKAT", judul:"Sertifikat", satuan:"sertifikat", utama:"nama", baru:{ nama:"", penerbit:"", tanggal:"", tautan:"" },
    isian:[F("nama", "Nama sertifikat"), F("penerbit", "Penerbit"), F("tanggal", "Terbit", { jenis:"month" }), F("tautan", "Tautan bukti", { jenis:"url" })] },
  { kunci:"SKILL", judul:"Keahlian", satuan:"bidang", utama:"grup", baru:{ grup:"", isi:[] },
    isian:[F("grup", "Bidang", { contoh:"API Testing" }), F("isi", "Keahlian", { jenis:"koma", bantu:"Pisahkan dengan koma." })] },
  { kunci:"PROYEK", judul:"Proyek", satuan:"proyek", utama:"judul", baru:{ judul:"", status:"Direncanakan", tag:[], isi:"", logo:"", banner:"", detail:"", demo:"", kode:"" },
    isian:[F("judul", "Judul"), F("status", "Status", { jenis:"pilihan" }), F("isi", "Deskripsi", { jenis:"panjang" }), F("tag", "Tag", { jenis:"koma", bantu:"Pisahkan dengan koma." }),
      F("demo", "Tautan coba"), F("kode", "Tautan kode"), F("detail", "Tautan detail"),
      F("banner", "Banner", { jenis:"gambar", nama:x => nama(x, "banner") }), F("logo", "Logo", { jenis:"gambar", png:true, nama:x => nama(x, "logo") })] },
];

const isiBagian = b => b.kunci === "SKILL" ? skill : d[b.kunci];
const data = () => ({ ...d, SKILL:daftarKeSkill(skill) });
const pesan = (teks, jenis="") => { $("pesan").textContent = teks; $("pesan").className = jenis; };
const ubah = () => {
  berubah = true;
  pesan("Ada perubahan yang belum disimpan.");
  if (sudahDiperiksa) tampilkanGalat();
};

// ---- formulir ----
function isian(f, id, x) {
  const kotak = el("div", { className:["panjang","baris","koma","gambar","pdf"].includes(f.jenis) ? "lebar" : "" });
  const nilai = x[f.kunci] ?? "";
  const pisah = f.jenis === "koma" ? "," : "\n";
  let i;
  if (f.jenis === "pilihan") {
    i = el("select");
    new Set([...STATUS_PROYEK, nilai]).forEach(s => i.append(el("option", { value:s, textContent:s })));
  } else if (f.jenis === "panjang" || f.jenis === "baris") i = el("textarea", { rows:4 });
  else i = el("input", { type:{ email:"email", month:"month", url:"url" }[f.jenis] || "text" });
  Object.assign(i, { id, value:Array.isArray(nilai) ? nilai.join(pisah === "," ? ", " : "\n") : nilai, placeholder:f.contoh || "", autocomplete:"off" });
  i.setAttribute("aria-describedby", `b-${id} g-${id}`);
  i.oninput = () => {
    x[f.kunci] = ["baris","koma"].includes(f.jenis) ? i.value.split(pisah).map(s => s.trim()).filter(Boolean) : i.value.trim();
    ubah();
  };
  const label = el("label", { textContent:f.label });
  label.htmlFor = id;
  kotak.append(label, i);
  if (f.jenis === "gambar" || f.jenis === "pdf") {
    const pilih = el("input", { type:"file", accept:f.jenis === "pdf" ? "application/pdf" : "image/png,image/jpeg,image/webp", ariaLabel:"Pilih file " + f.label });
    pilih.onchange = async () => {
      const file = pilih.files[0];
      if (!file) return;
      try {
        const [path, url] = f.jenis === "pdf" ? await siapkanPdf(file, f.nama(x)) : await siapkanGambar(file, f.nama(x), f.png);
        berkas.set(path, { base64:url.split(",")[1], url });
        i.value = x[f.kunci] = path;
        ubah();
      } catch (e) { pilih.value = ""; pesan(e.message, "galat"); }
    };
    kotak.append(pilih);
  }
  kotak.append(el("small", { id:"b-" + id, className:"muted", textContent:f.bantu || "" }), el("span", { id:"g-" + id, className:"galat" }));
  return kotak;
}

const bacaFile = file => new Promise((ok, gagal) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = () => gagal(new Error("File tidak bisa dibaca."));
  r.readAsDataURL(file);
});
async function siapkanPdf(file, path) {
  if (file.type !== "application/pdf") throw new Error("CV harus berupa file PDF.");
  if (file.size > 5e6) throw new Error("Ukuran CV maksimal 5 MB.");
  return [path + ".pdf", await bacaFile(file)];
}
// Gambar digambar ulang: ukurannya mengecil dan data lokasi dari kamera ikut terhapus.
async function siapkanGambar(file, path, png) {
  const g = await createImageBitmap(file).catch(() => { throw new Error("Gambar tidak bisa dibaca. Pakai JPG, PNG, atau WebP."); });
  const skala = Math.min(1, (png ? 256 : 1200) / Math.max(g.width, g.height));
  const k = el("canvas", { width:Math.max(1, Math.round(g.width * skala)), height:Math.max(1, Math.round(g.height * skala)) });
  const c = k.getContext("2d");
  if (!png) { c.fillStyle = "#fff"; c.fillRect(0, 0, k.width, k.height); }
  c.drawImage(g, 0, 0, k.width, k.height);
  return png ? [path + ".png", k.toDataURL("image/png")] : [path + ".jpg", k.toDataURL("image/jpeg", .85)];
}

function gambarFormulir() {
  const profil = el("section");
  const kisi = el("div", { className:"kisi" });
  kisi.append(...PROFIL.map(f => isian(f, f.kunci, d)));
  profil.append(el("h2", { textContent:"Profil" }), kisi);
  $("formulir").replaceChildren(profil, ...BAGIAN.map(b => {
    const s = el("section", { id:"bagian-" + b.kunci });
    gambarBagian(b, s);
    return s;
  }));
}
function gambarBagian(b, s, terbuka=-1) {
  const a = isiBagian(b);
  const tambah = el("button", { type:"button", className:"btn", textContent:"Tambah " + b.satuan, onclick:() => {
    a.push(structuredClone(b.baru));
    gambarBagian(b, s, a.length - 1);
    ubah();
    $(`${b.kunci}-${a.length - 1}-${b.utama}`).focus();
  } });
  s.replaceChildren(el("h2", { textContent:b.judul }), ...a.map((x, i) => {
    const kartu = el("details", { className:"butir", open:i === terbuka });
    const judul = el("summary");
    const segarkan = () => judul.textContent = x[b.utama] || "(belum diberi nama)";
    segarkan();
    const kisi = el("div", { className:"kisi" });
    kisi.append(...b.isian.map(f => isian(f, `${b.kunci}-${i}-${f.kunci}`, x)));
    kisi.addEventListener("input", segarkan);
    const pindah = ke => () => { a.splice(ke, 0, a.splice(i, 1)[0]); gambarBagian(b, s, ke); ubah(); s.children[ke + 1].querySelector("summary").focus(); };
    const aksi = el("div", { className:"aksi" });
    aksi.append(
      el("button", { type:"button", textContent:"Naikkan", disabled:i === 0, onclick:pindah(i - 1) }),
      el("button", { type:"button", textContent:"Turunkan", disabled:i === a.length - 1, onclick:pindah(i + 1) }),
      el("button", { type:"button", className:"hapus", textContent:"Hapus", onclick:() => {
        if (!confirm(`Hapus "${judul.textContent}"?`)) return;
        a.splice(i, 1);
        gambarBagian(b, s);
        ubah();
        s.lastChild.focus();
      } }));
    kartu.append(judul, kisi, aksi);
    return kartu;
  }), tambah);
  if (sudahDiperiksa) tampilkanGalat();
}
function muat(teks, sha="") {
  const baru = bacaData(teks);
  asal = { teks, sha };
  d = baru;
  skill = skillKeDaftar(d.SKILL);
  berkas.clear();
  berubah = sudahDiperiksa = false;
  gambarFormulir();
}

function tampilkanGalat() {
  const galat = [...periksa(d), ...periksaSkill(skill)];
  document.querySelectorAll("#formulir .galat").forEach(g => g.textContent = "");
  document.querySelectorAll("#formulir [aria-invalid]").forEach(i => i.removeAttribute("aria-invalid"));
  galat.forEach(({ id, pesan:p }) => { $("g-" + id).textContent = p; $(id).setAttribute("aria-invalid", "true"); });
  return galat;
}
function lolosPeriksa() {
  sudahDiperiksa = true;
  const galat = tampilkanGalat();
  if (!galat.length) return true;
  const i = $(galat[0].id);
  const kartu = i.closest("details");
  if (kartu) kartu.open = true;
  i.focus();
  pesan(`${galat.length} isian perlu diperbaiki.`, "galat");
  return false;
}

// ---- GitHub ----
async function api(path, body, method=body ? "POST" : "GET") {
  let r;
  try {
    r = await fetch(`https://api.github.com/repos/${REPO}/${path}`, { method, cache:"no-store", body:body && JSON.stringify(body),
      headers:{ Accept:"application/vnd.github+json", Authorization:"Bearer " + token, "X-GitHub-Api-Version":"2022-11-28" } });
  } catch { throw new Error("GitHub tidak bisa dihubungi. Periksa koneksi internetmu."); }
  if (r.ok) return r.json();
  throw new Error({
    401:"Token salah atau sudah kedaluwarsa.",
    403:"Token tidak punya izin. Pastikan izin Contents diatur ke Read and write, atau coba lagi nanti.",
    404:"Repo tidak ditemukan. Pastikan token diberi akses ke repo ini.",
    409:"Repo baru saja berubah. Coba simpan sekali lagi.",
    422:"Repo baru saja berubah. Coba simpan sekali lagi.",
  }[r.status] || `GitHub menjawab dengan kode ${r.status}. Coba lagi nanti.`);
}
const dekode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), c => c.charCodeAt(0)));
async function dataTerbaru(ref=CABANG) {
  const f = await api(`contents/data.js?ref=${ref}`);
  return { teks:dekode(f.content), sha:f.sha };
}

// Semua file masuk dalam satu commit, jadi situs hanya terbit sekali.
async function simpan() {
  const isi = tulisData(data());
  const dipakai = [...berkas].filter(([path]) => isi.includes(JSON.stringify(path)));
  const induk = (await api(`git/ref/heads/${CABANG}`)).object.sha;
  if ((await dataTerbaru(induk)).sha !== asal.sha) throw new Error("data.js di GitHub sudah berubah sejak halaman ini dimuat. Unduh data.js sebagai cadangan, lalu muat ulang halaman.");
  const pohonLama = (await api(`git/commits/${induk}`)).tree.sha;
  const tree = [{ path:"data.js", mode:"100644", type:"blob", content:isi }];
  for (const [path, { base64 }] of dipakai) tree.push({ path, mode:"100644", type:"blob", sha:(await api("git/blobs", { content:base64, encoding:"base64" })).sha });
  const pohon = await api("git/trees", { base_tree:pohonLama, tree });
  const commit = await api("git/commits", { message:"Perbarui isi CV lewat halaman admin", tree:pohon.sha, parents:[induk] });
  await api(`git/refs/heads/${CABANG}`, { sha:commit.sha, force:false }, "PATCH");
  asal = { teks:isi, sha:pohon.tree.find(t => t.path === "data.js").sha };
  berkas.clear();
  berubah = false;
}

// Menjalankan satu aksi jaringan; formulir dikunci supaya tidak berubah di tengah jalan.
async function kerjakan(teks, aksi) {
  if (sibuk) return;
  sibuk = true;
  $("isiAdmin").inert = true;
  pesan(teks);
  try { await aksi(); } catch (e) { pesan(e.message, "galat"); }
  sibuk = false;
  $("isiAdmin").inert = false;
}

$("masuk").onsubmit = e => {
  e.preventDefault();
  kerjakan("Menghubungkan ke GitHub...", async () => {
    token = $("token").value.trim();
    try {
      if (!token) throw new Error("Masukkan token dulu.");
      const baru = await dataTerbaru();
      const asing = kunciAsing(baru.teks);
      if (asing.length) throw new Error(`data.js berisi bagian yang tidak dikenal halaman ini (${asing.join(", ")}), jadi tidak bisa disimpan dari sini.`);
      if (baru.teks === asal.teks) asal.sha = baru.sha;
      else if (!berubah || confirm("Data di GitHub lebih baru daripada yang ada di formulir. Muat yang baru dan buang perubahanmu di sini?")) muat(baru.teks, baru.sha);
      else throw new Error("Belum terhubung. Unduh data.js kalau ingin menyimpan perubahanmu.");
    } catch (x) { token = ""; throw x; }
    $("token").value = "";
    $("masuk").hidden = true;
    $("terhubung").hidden = $("simpan").hidden = false;
    pesan(berubah ? "Terhubung. Ada perubahan yang belum disimpan." : "Terhubung. Formulir berisi data terbaru.", "ok");
  });
};
$("keluar").onclick = () => {
  token = "";
  $("masuk").hidden = false;
  $("terhubung").hidden = $("simpan").hidden = true;
  pesan("Token sudah dihapus dari halaman ini.");
};
$("simpan").onclick = () => {
  if (!berubah) return pesan("Belum ada perubahan untuk disimpan.");
  if (lolosPeriksa()) kerjakan("Menyimpan ke GitHub...", async () => {
    await simpan();
    pesan("Tersimpan ✓ Situs diperbarui dalam beberapa menit.", "ok");
  });
};
function unduh(namaFile, url) { el("a", { href:url, download:namaFile }).click(); }
$("unduh").onclick = () => {
  if (!lolosPeriksa()) return;
  const isi = tulisData(data());
  const url = URL.createObjectURL(new Blob([isi], { type:"text/javascript" }));
  unduh("data.js", url);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const ikut = [...berkas].filter(([path]) => isi.includes(JSON.stringify(path)));
  ikut.forEach(([path, b]) => unduh(path.split("/").pop(), b.url));
  pesan("data.js diunduh. Unggah ke repo untuk menerbitkannya." + (ikut.length ? " Unggah juga: " + ikut.map(([p]) => p).join(", ") : ""), "ok");
};

// ---- pratinjau ----
async function pratinjau() {
  const html = await fetch(alamat($("halaman").value), { cache:"no-store" }).then(r => r.text());
  const draf = JSON.parse(JSON.stringify(data()), (k, v) => typeof v === "string" && berkas.has(v) ? berkas.get(v).url : v);
  const bingkai = el("iframe", { title:"Pratinjau situs" });
  bingkai.dataset.draf = JSON.stringify(draf);
  bingkai.srcdoc = html.replace("<head>", `<head><base href="${AKAR.href}">`).replace('src="data.js"', 'src="admin/pratinjau.js"');
  $("bingkai").replaceChildren(bingkai);
}
$("lihat").onclick = () => { if (lolosPeriksa()) { $("pratinjau").showModal(); pratinjau(); } };
$("halaman").onchange = pratinjau;
$("tutup").onclick = () => $("pratinjau").close();

addEventListener("beforeunload", e => { if (berubah) e.preventDefault(); });
muat(asal.teks);
