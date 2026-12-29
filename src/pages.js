/* ------------------------------------------------------------------
   Una página por registro:  n/<slug>/index.html  (para los buscadores).
   El index.html no cambia: estas páginas solo aparecen en el sitemap.

   Las direcciones quedan fijadas en src/slugs.json (va al repositorio):
   si se corrige un título, el registro conserva su URL.
   ------------------------------------------------------------------ */
const fs = require("fs");
const path = require("path");

const MARK = "<!-- pagina-de-registro -->";
const SLUGS = path.join(__dirname, "slugs.json");

/* asigna it.slug: primero por título; si cambió, por fecha + primera fuente */
function assignSlugs(items, norm) {
  const old = fs.existsSync(SLUGS) ? JSON.parse(fs.readFileSync(SLUGS, "utf8")) : {};
  const free = new Set(Object.keys(old));
  const claim = (it, s) => { it.slug = s; free.delete(s); };

  items.forEach(it => {
    const s = [...free].find(k => old[k].title === it.title);
    if (s) claim(it, s);
  });
  items.filter(it => !it.slug).forEach(it => {
    const c = [...free].filter(k => old[k].iso === it.iso && old[k].source === it.sources[0].u);
    if (c.length === 1) claim(it, c[0]);
  });

  const used = new Set(items.map(i => i.slug).filter(Boolean));
  items.filter(it => !it.slug).forEach(it => {
    let base = norm(it.title).replace(/[“”"'’‘.,:;!?()«»$%]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (base.length > 70) base = base.slice(0, 71).replace(/-[^-]*$/, "");
    let s = base, n = 2;
    while (used.has(s)) s = `${base}-${n++}`;
    used.add(s);
    it.slug = s;
  });

  const out = {};
  items.slice().sort((a, b) => a.slug.localeCompare(b.slug))
    .forEach(it => { out[it.slug] = { title: it.title, iso: it.iso, source: it.sources[0].u }; });
  fs.writeFileSync(SLUGS, JSON.stringify(out, null, 1) + "\n", "utf8");
}

const clip = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + "…";

function page(it, { CATS, t, SITE, ICON, esc }) {
  /* nada acá depende del total de registros ni de la fecha del build:
     así, sumar una noticia no reescribe las demás páginas */
  const image = `${SITE}/og-image.png?v=com`;
  const imageAlt = "Milei MIENTE — registros con fuente sobre Javier Milei";
  const c = CATS[it.cat];
  const url = `${SITE}/n/${it.slug}/`;
  const desc = clip(it.body, 160);
  const enc = encodeURIComponent;
  const q = it.quote ? `<blockquote>“${esc(it.quote.t)}”<cite>${esc(it.quote.c)}</cite></blockquote>` : "";
  const f = it.flag ? `<div class="flag"><span aria-hidden="true">⚠</span><span>${esc(it.flag).replace(/^([^.]+\.)/, "<b>$1</b>")}</span></div>` : "";
  const src = it.sources.map(s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer nofollow">${esc(s.t)}</a></li>`).join("");
  const ld = {
    "@context": "https://schema.org", "@type": "Article",
    headline: clip(it.title, 110), description: desc, url, mainEntityOfPage: url,
    inLanguage: t.lang, image, dateModified: it.iso, temporalCoverage: it.iso,
    author: { "@type": "Organization", name: "Milei MIENTE", url: t.href },
    isPartOf: { "@type": "WebSite", "@id": `${SITE}/#website`, url: t.href, name: "Milei MIENTE" },
    citation: it.sources.map(s => s.u)
  };

  return `<!DOCTYPE html>
<html lang="${t.lang}" prefix="og: https://ogp.me/ns#">
<head>
${MARK}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(it.title)} — Milei MIENTE</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Milei MIENTE">
<meta property="og:locale" content="${t.locale}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(it.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(it.title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="../style.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 1).replace(/</g, "\\u003c")}
</script>
<script>try{var s=localStorage.getItem("mm-theme");if(s)document.documentElement.setAttribute("data-theme",s);}catch(e){}</script>
<noscript><style>.share{display:none}</style></noscript>
</head>
<body class="single">

<header class="single-head">
 <a class="brand" href="../../">Milei <span class="miente">MIENTE</span></a>
 <p>${esc(t.tagline)}</p>
</header>

<main class="wrap">
 <article class="card" style="--c:${c.color}">
  <div class="card-top">
   <time class="date" datetime="${it.iso}">${esc(it.date)}</time>
   <span class="tag">${esc(c.label)}</span>
  </div>
  <h1>${esc(it.title)}</h1>
  <p>${esc(it.body)}</p>
  ${q}${f}
  <div class="sources">
   <p class="sources-label">${esc(t.cardSources)}</p>
   <ul>${src}</ul>
  </div>
 </article>

 <div class="share" role="group" aria-label="${esc(t.itemShareAria)}">
  <span class="share-label">${esc(t.share)}</span>
  <a class="sbtn sx" href="https://twitter.com/intent/tweet?text=${enc(it.title)}&amp;url=${enc(url)}" target="_blank" rel="noopener">${ICON.x}X</a>
  <a class="sbtn sfb" href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}" target="_blank" rel="noopener">${ICON.fb}Facebook</a>
  <a class="sbtn swa" href="https://api.whatsapp.com/send?text=${enc(it.title + " " + url)}" target="_blank" rel="noopener">${ICON.wa}WhatsApp</a>
  <a class="sbtn stg" href="https://t.me/share/url?url=${enc(url)}&amp;text=${enc(it.title)}" target="_blank" rel="noopener">${ICON.tg}Telegram</a>
  <button class="sbtn scopy" type="button" id="copy">${ICON.copy}${esc(t.copyLink)}</button>
  <button class="sbtn" type="button" id="native" hidden>${ICON.native}${esc(t.shareNative)}</button>
 </div>

 <p class="back"><a href="../../">← Ver la línea de tiempo completa</a></p>
</main>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
var URL_REG = ${JSON.stringify(url)};
var TITLE = ${JSON.stringify(it.title).replace(/</g, "\\u003c")};
var OK = ${JSON.stringify(t.toastCopied)};
function toast(msg){
  var el = document.getElementById("toast");
  el.textContent = msg; el.classList.add("show");
  setTimeout(function(){ el.classList.remove("show"); }, 2400);
}
document.getElementById("copy").addEventListener("click", function(){
  if(!navigator.clipboard){ toast(URL_REG); return; }
  navigator.clipboard.writeText(URL_REG).then(function(){ toast(OK); }, function(){ toast(URL_REG); });
});
if(navigator.share){
  var b = document.getElementById("native");
  b.hidden = false;
  b.addEventListener("click", function(){
    navigator.share({ title: TITLE, text: TITLE, url: URL_REG }).catch(function(){});
  });
}
</script>
</body>
</html>
`;
}

const EXTRA_CSS = `
/* ---------- página de un registro ---------- */
.single-head{text-align:center; padding:30px 20px 22px; border-bottom:1px solid var(--line)}
.single-head .brand{font-family:var(--serif); font-size:2.2rem; font-weight:700; color:var(--ink); text-decoration:none; letter-spacing:-.02em}
.single-head .miente{color:var(--accent)}
.single-head p{margin:6px 0 0; color:var(--ink-faint); font-size:.9rem}
.single main{padding-top:28px; padding-bottom:50px}
.card h1{font-family:var(--serif); font-size:1.6rem; line-height:1.25; margin:0 0 12px; letter-spacing:-.01em}
.back{text-align:center; margin-top:26px}
.back a{font:600 .95rem var(--sans); color:var(--accent); text-decoration:none}
`;

module.exports = function buildPages(items, ctx) {
  const { ROOT, CSS, norm } = ctx;
  assignSlugs(items, norm);

  const dir = path.join(ROOT, "n");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "style.css"), CSS + EXTRA_CSS, "utf8");
  items.forEach(it => {
    fs.mkdirSync(path.join(dir, it.slug), { recursive: true });
    fs.writeFileSync(path.join(dir, it.slug, "index.html"), page(it, ctx), "utf8");
  });

  /* borra páginas de registros que ya no existen (solo las que generó este script) */
  const keep = new Set(items.map(i => i.slug));
  fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !keep.has(d.name)).forEach(d => {
    const f = path.join(dir, d.name, "index.html");
    if (fs.existsSync(f) && fs.readFileSync(f, "utf8").includes(MARK)) {
      fs.unlinkSync(f);
      if (!fs.readdirSync(path.join(dir, d.name)).length) fs.rmdirSync(path.join(dir, d.name));
    }
  });

  return items.map(it => ({ url: `${ctx.SITE}/n/${it.slug}/`, iso: it.iso }));
};
