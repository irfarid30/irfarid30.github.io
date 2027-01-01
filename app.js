const $ = id => document.getElementById(id);
const el = (tag, props={}) => Object.assign(document.createElement(tag), props);

document.querySelectorAll(".nama").forEach(e => e.textContent = NAMA);
$("tahun").textContent = new Date().getFullYear();

// isi teks atau link; elemen dihapus jika datanya kosong
const teks = (id, nilai) => { if ($(id)) nilai ? $(id).textContent = nilai : $(id).remove(); };
const tautan = (id, url) => { if ($(id)) url ? $(id).href = url : $(id).remove(); };
teks("tentangTeks", TENTANG);
teks("lokasi", LOKASI && "📍 " + LOKASI);
teks("status", STATUS);
teks("alamatEmail", EMAIL);
tautan("cv", CV);
tautan("email", EMAIL && `mailto:${EMAIL}`);
tautan("github", `https://github.com/${USERNAME}`);
tautan("linkedin", LINKEDIN);

if ($("salin")) {
  if (!EMAIL) $("salin").remove();
  else $("salin").onclick = async () => {
    try { await navigator.clipboard.writeText(EMAIL); $("salin").textContent = "Tersalin ✓"; }
    catch { $("salin").textContent = "Gagal, salin manual"; }
    setTimeout(() => $("salin").textContent = "Salin email", 2000);
  };
}

// gambar hanya dipasang jika filenya ada
function pasangGambar(wadah, file, alt) {
  if (!file) return;
  const g = el("img", { alt });
  g.onload = () => wadah.replaceChildren(g);
  g.src = file;
}

if ($("foto")) {
  $("inisial").textContent = NAMA.split(" ").map(k => k[0]).slice(0,2).join("").toUpperCase();
  pasangGambar($("inisial"), FOTO, `Foto ${NAMA}`);
}

// tema
const tombolTema = document.querySelectorAll(".tema button");
function pakaiTema(t) {
  document.documentElement.dataset.tema = t;
  tombolTema.forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t));
}
pakaiTema(document.documentElement.dataset.tema || "");
tombolTema.forEach(b => b.onclick = () => {
  pakaiTema(b.dataset.t);
  try { localStorage.setItem("tema", b.dataset.t); } catch {}
});

if ($("skill")) Object.entries(SKILL).forEach(([grup, daftar]) => {
  const kotak = el("div", { className:"grup" });
  const chips = el("div", { className:"chips" });
  daftar.forEach(s => chips.append(el("span", { className:"chip", textContent:s })));
  kotak.append(el("h3", { textContent:grup }), chips);
  $("skill").append(kotak);
});

if ($("daftar")) PROYEK.forEach(p => {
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
  $("daftar").append(card);
});
