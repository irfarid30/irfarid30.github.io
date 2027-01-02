const $ = id => document.getElementById(id);
const el = (tag, props={}) => Object.assign(document.createElement(tag), props);

// alamat akar situs, supaya path di data.js berlaku juga dari dalam subfolder
const AKAR = new URL(".", document.currentScript.src);
const alamat = path => new URL(path, AKAR).href;

document.querySelectorAll(".nama").forEach(e => e.textContent = NAMA);
$("tahun").textContent = new Date().getFullYear();

// isi teks atau link; elemen dihapus jika datanya kosong
const teks = (id, nilai) => { if ($(id)) nilai ? $(id).textContent = nilai : $(id).remove(); };
const tautan = (id, url) => { if ($(id)) url ? $(id).href = url : $(id).remove(); };
teks("tentangTeks", TENTANG);
teks("lokasi", LOKASI && "📍 " + LOKASI);
teks("status", STATUS);
teks("alamatEmail", EMAIL);
tautan("cv", CV && alamat(CV));
tautan("email", EMAIL && `mailto:${EMAIL}`);
tautan("github", `https://github.com/${USERNAME}`);
tautan("linkedin", LINKEDIN);

async function salinEmail() {
  try { await navigator.clipboard.writeText(EMAIL); return "Tersalin ✓"; }
  catch { return "Gagal, salin manual"; }
}
if ($("salin")) {
  if (!EMAIL) $("salin").remove();
  else $("salin").onclick = async () => {
    $("salin").textContent = await salinEmail();
    setTimeout(() => $("salin").textContent = "Salin email", 2000);
  };
}

// gambar hanya dipasang jika filenya ada
function pasangGambar(wadah, file, alt) {
  if (!file) return;
  const g = el("img", { alt });
  g.onload = () => wadah.replaceChildren(g);
  g.src = alamat(file);
}

const INISIAL = NAMA.split(" ").map(k => k[0]).slice(0,2).join("").toUpperCase();
if ($("foto")) {
  $("inisial").textContent = INISIAL;
  pasangGambar($("inisial"), FOTO, `Foto ${NAMA}`);
}

// sidebar
const IKON = {
  profil:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  proyek:'<path d="M3 6h6l2 3h10v10H3z"/>',
  kontak:'<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
};
const sisi = document.querySelector(".sisi");
const avatar = sisi.querySelector(".avatar");
avatar.textContent = INISIAL;
pasangGambar(avatar, FOTO, "");
sisi.querySelector(".status-kerja").textContent = STATUS;
const menu = sisi.querySelectorAll("nav a");
menu.forEach(a => a.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[a.dataset.ikon]}</svg>`));
const tombolMenu = sisi.querySelector(".menu");
function bukaMenu(buka) {
  $("laci").classList.toggle("buka", buka);
  tombolMenu.setAttribute("aria-expanded", buka);
}
tombolMenu.onclick = () => bukaMenu(tombolMenu.getAttribute("aria-expanded") !== "true");
sisi.addEventListener("keydown", e => {
  if (e.key === "Escape" && tombolMenu.getAttribute("aria-expanded") === "true") { bukaMenu(false); tombolMenu.focus(); }
});

// tema
const tombolTema = document.querySelectorAll(".tema button");
function pakaiTema(t) {
  document.documentElement.dataset.tema = t;
  tombolTema.forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t));
}
pakaiTema(document.documentElement.dataset.tema || "");
function gantiTema(t) {
  pakaiTema(t);
  try { localStorage.setItem("tema", t); } catch {}
}
tombolTema.forEach(b => b.onclick = () => gantiTema(b.dataset.t));

// karier, pendidikan, dan sertifikat; bagian dihapus jika datanya kosong
const BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
const pecah = s => s.split("-").map(Number);
const namaBulan = ([tahun, bulan]) => `${BULAN[bulan - 1]} ${tahun}`;
const rentang = (mulai, selesai) => `${namaBulan(pecah(mulai))} – ${selesai ? namaBulan(pecah(selesai)) : "sekarang"}`;
function lama(mulai, selesai) {
  const kini = new Date();
  const a = pecah(mulai), b = selesai ? pecah(selesai) : [kini.getFullYear(), kini.getMonth() + 1];
  const total = (b[0] - a[0]) * 12 + b[1] - a[1] + 1; // bulan awal dan akhir ikut dihitung
  return [[Math.floor(total / 12), "tahun"], [total % 12, "bulan"]].filter(([n]) => n).map(x => x.join(" ")).join(" ");
}
function isiBagian(id, wadah, daftar, buat) {
  if (!$(id)) return;
  if (daftar.length) $(wadah).append(...daftar.map(buat));
  else $(id).remove();
}
function butirLinimasa(judul, k, waktu) {
  const li = el("li");
  li.append(
    el("h3", { textContent:judul }),
    el("p", { textContent:[k.tempat, k.lokasi].filter(Boolean).join(", ") }),
    el("p", { className:"muted", textContent:[waktu, k.jenis].filter(Boolean).join(" · ") }));
  if (k.poin?.length) {
    const rinci = el("details"), ul = el("ul");
    ul.append(...k.poin.map(p => el("li", { textContent:p })));
    rinci.append(el("summary", { textContent:"Lihat detail" }), ul);
    li.append(rinci);
  }
  return li;
}
isiBagian("karier", "daftarKarier", KARIER, k =>
  butirLinimasa(k.posisi, k, `${rentang(k.mulai, k.selesai)} (${lama(k.mulai, k.selesai)})`));
// typeof: data.js versi lama di cache browser belum punya dua bagian ini
isiBagian("pendidikan", "daftarPendidikan", typeof PENDIDIKAN === "undefined" ? [] : PENDIDIKAN, k =>
  butirLinimasa(k.program, k, rentang(k.mulai, k.selesai)));
isiBagian("sertifikat", "daftarSertifikat", typeof SERTIFIKAT === "undefined" ? [] : SERTIFIKAT, s => {
  const kartu = el("article", { className:"card" });
  kartu.append(el("h3", { textContent:s.nama }),
    el("p", { className:"muted", textContent:[s.penerbit, s.tanggal && namaBulan(pecah(s.tanggal))].filter(Boolean).join(" · ") }));
  if (s.tautan) {
    const links = el("div", { className:"links" });
    links.append(el("a", { href:s.tautan, textContent:"Lihat bukti →", ariaLabel:"Lihat bukti " + s.nama }));
    kartu.append(links);
  }
  return kartu;
});

// satu baris tombol filter; pilihan "" berarti semua
function barisFilter(wadah, label, pilihan, saatPilih) {
  const baris = el("div");
  baris.setAttribute("role", "group");
  baris.setAttribute("aria-label", "Filter " + label.toLowerCase());
  baris.append(el("span", { textContent:label }));
  const tombol = ["", ...pilihan].map(p => {
    const b = el("button", { type:"button", textContent:p || "Semua" });
    b.setAttribute("aria-pressed", p === "");
    b.onclick = () => {
      tombol.forEach(t => t.setAttribute("aria-pressed", t === b));
      saatPilih(p);
    };
    return b;
  });
  baris.append(...tombol);
  wadah.append(baris);
}


if ($("skill") && Object.keys(SKILL).length > 1) barisFilter($("saringSkill"), "Bidang", Object.keys(SKILL), p =>
  [...$("skill").children].forEach(k => k.hidden = p !== "" && k.dataset.grup !== p));

if ($("skill")) Object.entries(SKILL).forEach(([grup, daftar]) => {
  const kotak = el("div", { className:"grup" });
  kotak.dataset.grup = grup;
  const chips = el("div", { className:"chips" });
  daftar.forEach(s => chips.append(el("span", { className:"chip", textContent:s })));
  kotak.append(el("h3", { textContent:grup }), chips);
  $("skill").append(kotak);
});

if ($("daftar")) {
  const pilih = { status:"", tag:"" };
  const saring = () => {
    let n = 0;
    PROYEK.forEach((p, i) => {
      const cocok = (!pilih.status || p.status === pilih.status) && (!pilih.tag || p.tag.includes(pilih.tag));
      $("daftar").children[i].hidden = !cocok;
      n += cocok;
    });
    $("jumlah").textContent = n ? `Menampilkan ${n} dari ${PROYEK.length} proyek` : "Tidak ada proyek yang cocok. Coba filter lain.";
  };
  PROYEK.forEach(p => $("daftar").append(kartuProyek(p)));
  barisFilter($("saringProyek"), "Status", new Set(PROYEK.map(p => p.status)), s => { pilih.status = s; saring(); });
  barisFilter($("saringProyek"), "Tag", new Set(PROYEK.flatMap(p => p.tag)), t => { pilih.tag = t; saring(); });
  saring();
}

function kartuProyek(p) {
  const card = el("article", { className:"card" });
  const banner = el("div", { className:"banner" });
  const logo = el("div", { className:"logo", textContent:p.judul[0] });
  pasangGambar(banner, p.banner, `Banner ${p.judul}`);
  pasangGambar(logo, p.logo, `Logo ${p.judul}`);
  const tag = el("div", { className:"chips kecil" });
  tag.append(el("span", { className:"chip st-" + p.status.toLowerCase(), textContent:p.status }));
  p.tag.forEach(t => tag.append(el("span", { className:"chip", textContent:t })));
  const links = el("div", { className:"links" });
  [["Detail", p.detail], ["Coba", p.demo], ["Kode", p.kode]].forEach(([nama, url]) => {
    if (url) links.append(el("a", { href:url, textContent:nama + " →", ariaLabel:`${nama} ${p.judul}` }));
  });
  const isi = el("div", { className:"isi" });
  isi.append(el("h3", { textContent:p.judul }), tag, el("p", { className:"muted", textContent:p.isi }), links);
  card.append(banner, logo, isi);
  return card;
}

// palet perintah (Ctrl+K atau Cmd+K)
const buka = url => () => { location.href = url; };
const PERINTAH = [
  ...[...menu].map(a => ["Halaman", a.textContent.trim(), buka(a.href)]),
  ...PROYEK.flatMap(p => [
    p.detail && ["Proyek", p.judul, buka(alamat(p.detail))],
    p.demo && ["Proyek", "Coba " + p.judul, buka(alamat(p.demo))],
  ]),
  ...[...tombolTema].map(b => ["Tampilan", b.ariaLabel, () => gantiTema(b.dataset.t)]),
  EMAIL && ["Kontak", "Kirim email", buka(`mailto:${EMAIL}`)],
  EMAIL && ["Kontak", "Salin email", salinEmail],
  ["Kontak", "GitHub", buka(`https://github.com/${USERNAME}`)],
  LINKEDIN && ["Kontak", "LinkedIn", buka(LINKEDIN)],
  CV && ["Kontak", "Unduh CV", () => el("a", { href:alamat(CV), download:"" }).click()],
].filter(Boolean);

const palet = el("dialog", { className:"palet", ariaLabel:"Palet perintah" });
palet.innerHTML = `<input type="text" role="combobox" aria-label="Cari perintah" aria-expanded="true" aria-controls="hasilPalet" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Cari halaman, proyek, atau tema">
  <div role="listbox" id="hasilPalet" aria-label="Perintah"></div><p role="status"></p>`;
document.body.append(palet);
const cari = palet.querySelector("input"), hasilPalet = $("hasilPalet"), pesanPalet = palet.querySelector("p");
let aktif = 0;

function sorot(i) {
  const opsi = [...hasilPalet.children];
  aktif = opsi.length ? (i + opsi.length) % opsi.length : 0;
  opsi.forEach((o, n) => o.setAttribute("aria-selected", n === aktif));
  cari.setAttribute("aria-activedescendant", opsi[aktif]?.id || "");
  opsi[aktif]?.scrollIntoView({ block:"nearest" });
}
async function jalankan(aksi) {
  const pesan = await aksi();
  if (pesan) pesanPalet.textContent = pesan; // mis. hasil salin email; palet tetap terbuka
  else palet.close();
}
function isiPalet() {
  const kata = cari.value.toLowerCase().split(" ").filter(Boolean);
  const cocok = PERINTAH.filter(([grup, nama]) => kata.every(k => `${grup} ${nama}`.toLowerCase().includes(k)));
  hasilPalet.replaceChildren(...cocok.map(([grup, nama, aksi], i) => {
    const o = el("div", { id:"perintah-" + i, onclick:() => jalankan(aksi), onmousemove:() => { if (aktif !== i) sorot(i); } });
    o.setAttribute("role", "option");
    o.append(el("span", { textContent:nama }), el("small", { textContent:grup }));
    return o;
  }));
  pesanPalet.textContent = cocok.length ? "" : "Tidak ada perintah yang cocok.";
  sorot(0);
}
function bukaPalet() {
  bukaMenu(false);
  cari.value = "";
  palet.showModal();
  isiPalet();
  cari.focus();
}
cari.oninput = isiPalet;
palet.onclick = e => { if (e.target === palet) palet.close(); };
palet.onkeydown = e => {
  if (e.isComposing) return;
  const aksi = {
    ArrowDown:() => sorot(aktif + 1),
    ArrowUp:() => sorot(aktif - 1),
    Enter:() => hasilPalet.children[aktif]?.click(),
  }[e.key];
  if (aksi) { e.preventDefault(); aksi(); }
};
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
    e.preventDefault();
    palet.open ? palet.close() : bukaPalet();
  }
});
const tombolPalet = sisi.querySelector(".buka-palet");
tombolPalet.onclick = bukaPalet;
if (/Mac|iPhone|iPad/.test(navigator.platform)) tombolPalet.querySelector("kbd").textContent = "⌘ K";
