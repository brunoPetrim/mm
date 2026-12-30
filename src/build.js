/* ------------------------------------------------------------------
   Generador del sitio (solo español rioplatense).  Corré:  node src/build.js

   Lee    src/timeline-data.js (+ src/parts/*.js) y src/styles.css
   Escribe index.html, robots.txt, sitemap.xml, favicon.svg, site.webmanifest,
           .nojekyll, CNAME, n/<slug>/ (ver src/pages.js)  y  src/og-image.html
   ------------------------------------------------------------------ */
const fs = require("fs");
const path = require("path");
const { CATS, ITEMS } = require("./timeline-data.js");

const ROOT = path.join(__dirname, "..");
const SITE = "https://mileimiente.com";   // <= dominio canónico
const UPDATED = "2026-12-30";
const UPDATED_LABEL = "30 de diciembre de 2026";

/* ---------- helpers ---------- */
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = s => norm(s).replace(/[“”"'’‘.,:;!?()«»$]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72);

const MESES = { enero: "01", febrero: "02", marzo: "03", abril: "04", mayo: "05", junio: "06", julio: "07", agosto: "08", septiembre: "09", setiembre: "09", octubre: "10", noviembre: "11", diciembre: "12" };
function isoOf(it) {
  if (it.sort) return it.sort;
  const d = norm(it.date);
  let m = d.match(/(\d{1,2}) de ([a-z]+) de (\d{4})/);
  if (m && MESES[m[2]]) return `${m[3]}-${MESES[m[2]]}-${String(m[1]).padStart(2, "0")}`;
  m = d.match(/([a-z]+) de (\d{4})/);
  if (m && MESES[m[1]]) return `${m[2]}-${MESES[m[1]]}`;
  m = d.match(/(\d{4})/);
  return m ? m[1] : String(it.year);
}

/* ---------- ordena (más nuevo primero) e identifica ---------- */
const items = ITEMS.slice().sort((a, b) => b.year - a.year || isoOf(b).localeCompare(isoOf(a)));
const seen = new Set();
items.forEach(it => {
  if (!CATS[it.cat]) throw new Error("categoría desconocida: " + it.cat + " en " + it.title);
  if (!it.sources || !it.sources.length) throw new Error("registro sin fuente: " + it.title);
  it.sources.forEach(s => { if (!/^https?:\/\//.test(s.u)) throw new Error("URL inválida: " + s.u); });
  let id = `${it.year}-${slug(it.title)}`;
  while (seen.has(id)) id += "-b";
  seen.add(id);
  it.id = id;
  it.iso = isoOf(it);
});

const YEAR_MIN = items[items.length - 1].year;
const YEAR_MAX = items[0].year;
const N = items.length;

/* ---------- textos de interfaz ---------- */
const t = {
  lang: "es-AR", locale: "es_AR", href: `${SITE}/`,
  tagline: "Nada de esto es inventado. Chequeá la fuente.",
  subhead: `Línea de tiempo · ${YEAR_MIN} — ${YEAR_MAX}`,
  lede: "Recopilación cronológica de episodios, investigaciones, promesas y declaraciones públicas del presidente Javier Milei, su gobierno y su entorno, con las fuentes periodísticas y oficiales de cada registro: medios argentinos, prensa internacional y documentos públicos. Donde hay una acusación abierta, el registro incluye también la respuesta del aludido.",
  share: "Compartí", copyLink: "Copiar link", shareNative: "Compartir",
  shareAria: "Compartir esta página",
  updated: "Actualizado el", records: "registros",
  sourcesLabel: "Fuentes:",
  sourcesNote: "diarios y agencias argentinas e internacionales, chequeos y documentos oficiales",
  searchPlaceholder: "Buscá por palabra clave (ej.: $LIBRA, ANDIS, FMI, Karina)",
  searchAria: "Buscar en la línea de tiempo",
  filters: "Filtros", theme: "Tema", themeAria: "Cambiar entre tema claro y oscuro", clear: "Limpiar",
  filterAria: "Filtrar por tema",
  countAll: `Mostrando los ${N} registros, de ${YEAR_MIN} a ${YEAR_MAX}.`,
  countSome: ["", " de ", " registros."],
  empty: "Ningún registro coincide con el filtro actual.",
  cardSources: "Fuentes",
  itemShare: "Compartir noticia", itemShareAria: "Compartir este registro",
  plinkTitle: "Copiar el link directo a este registro",
  backtop: "↑ Volver al inicio",
  toastCopied: "Link copiado.", toastItemCopied: "Link del registro copiado.",
  title: "Milei MIENTE — la línea de tiempo de Javier Milei, con fuentes",
  ogTitle: "Milei MIENTE — nada de esto es inventado, chequeá la fuente",
  desc: `${N} registros sobre Javier Milei y su gobierno, de ${YEAR_MIN} a ${YEAR_MAX}: $LIBRA, ANDIS, Espert, promesas económicas, FMI, jubilados, discapacidad, universidades, prensa y política exterior — cada uno con el link a la fuente original.`,
  shareText: `Milei MIENTE — ${N} registros sobre Javier Milei y su gobierno, cada uno con el link a la fuente. Nada de esto es inventado: chequeá la fuente.`,
  imgAlt: `Milei MIENTE — ${N} registros con fuente sobre Javier Milei, de ${YEAR_MIN} a ${YEAR_MAX}`,
  ogImage: `${SITE}/og-image.png?v=${N}-com`,
  keywords: ["Javier Milei","Milei MIENTE","$LIBRA","Karina Milei","ANDIS","Spagnuolo","Espert","Fred Machado","Adorni","FMI","swap Estados Unidos","jubilados","discapacidad","Garrahan","universidades","reforma laboral","DNU 70/2023","Lijo","Corte Suprema","Pablo Grillo","Villarruel","Ficha Limpia","inflación","pobreza INDEC","motosierra","línea de tiempo","chequeo","fuentes"].join(", "),
  newsKeywords: "Javier Milei, $LIBRA, ANDIS, Karina Milei, FMI, Argentina, gobierno",
  ldListName: `Línea de tiempo: Javier Milei, ${YEAR_MIN}–${YEAR_MAX}`,
  ldListDesc: "Registros cronológicos con las fuentes periodísticas y oficiales de cada episodio."
};

/* ---------- markup ---------- */
function card(it) {
  const c = CATS[it.cat];
  const q = it.quote ? `<blockquote>“${esc(it.quote.t)}”<cite>${esc(it.quote.c)}</cite></blockquote>` : "";
  const f = it.flag ? `<div class="flag"><span aria-hidden="true">⚠</span><span>${esc(it.flag).replace(/^([^.]+\.)/, "<b>$1</b>")}</span></div>` : "";
  const src = it.sources.map(s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer nofollow">${esc(s.t)}</a></li>`).join("");
  const hay = norm([it.title, it.body, it.date, c.label, it.quote?.t || "", it.flag || "", it.sources.map(s => s.t).join(" ")].join(" "));
  return `   <li class="item" id="${it.id}" data-cat="${it.cat}" data-text="${esc(hay)}" style="--c:${c.color}">
    <article class="card">
     <div class="card-top">
      <time class="date" datetime="${it.iso}">${esc(it.date)}</time>
      <span class="tag">${esc(c.label)}</span>
      <a class="plink" href="#${it.id}" title="${esc(t.plinkTitle)}" aria-label="${esc(t.plinkTitle)}">#</a>
     </div>
     <h3>${esc(it.title)}</h3>
     <p>${esc(it.body)}</p>
     ${q}${f}
     <div class="sources">
      <p class="sources-label">${esc(t.cardSources)}</p>
      <ul>${src}</ul>
     </div>
     <div class="card-actions">
      <button class="sbtn ishare" type="button" aria-label="${esc(t.itemShareAria)}: ${esc(it.title)}">${ICON.native}${esc(t.itemShare)}</button>
     </div>
    </article>
   </li>`;
}

const years = [...new Set(items.map(i => i.year))];

const ICON = {
  x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-7 8 7.6 12h-6.3l-4.9-7.8L5.6 22H2.4l7.4-8.4L2.2 2h6.4l4.6 7.3L18.9 2Zm-1.1 18h1.8L7.3 3.8H5.4L17.8 20Z"/></svg>`,
  fb: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z"/></svg>`,
  wa: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.1-1.4A9.9 9.9 0 1 0 12 2Zm0 1.8a8.1 8.1 0 0 1 0 16.2 8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.1 8.1 0 0 1 12 3.8Zm-3 4c-.2 0-.5.1-.7.4-.3.3-.8.8-.8 1.8s.7 2 .8 2.1c.1.2 1.4 2.3 3.5 3.1 1.8.7 2.1.6 2.5.5.4 0 1.3-.5 1.5-1.1.2-.5.2-1 .1-1.1 0-.1-.2-.2-.4-.3l-1.4-.7c-.2 0-.4-.1-.5.1l-.6.8c-.1.1-.3.2-.5.1a6.6 6.6 0 0 1-1.9-1.2 7.3 7.3 0 0 1-1.3-1.7c-.1-.2 0-.3.1-.4l.4-.5c.1-.2.2-.3.3-.5 0-.2 0-.3-.1-.5l-.6-1.4c-.1-.4-.3-.4-.4-.4h-.5Z"/></svg>`,
  tg: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.3 19 19.1c-.2 1-.8 1.2-1.6.8l-4.4-3.2-2.1 2c-.2.3-.4.4-.9.4l.3-4.4 8.1-7.3c.4-.3 0-.5-.5-.2L7.9 12.5l-4.3-1.3c-.9-.3-.9-.9.2-1.3l16.6-6.4c.8-.3 1.5.2 1.5 1.1Z"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>`,
  native: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 16V4m0 0 4 4m-4-4L8 8"/><path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>`
};
const enc = encodeURIComponent;

function shareBar(id, extraClass, withIcons) {
  const i = k => (withIcons ? ICON[k] : "");
  const U = t.href, S = t.shareText;
  return `<div class="share ${extraClass}" id="${id}" role="group" aria-label="${esc(t.shareAria)}">
      <span class="share-label">${esc(t.share)}</span>
      <a class="sbtn sx" data-share="x" href="https://twitter.com/intent/tweet?text=${enc(S)}&amp;url=${enc(U)}" target="_blank" rel="noopener">${i("x")}X</a>
      <a class="sbtn sfb" data-share="fb" href="https://www.facebook.com/sharer/sharer.php?u=${enc(U)}" target="_blank" rel="noopener">${i("fb")}Facebook</a>
      <a class="sbtn swa" data-share="wa" href="https://api.whatsapp.com/send?text=${enc(S + " " + U)}" target="_blank" rel="noopener">${i("wa")}WhatsApp</a>
      <a class="sbtn stg" data-share="tg" href="https://t.me/share/url?url=${enc(U)}&amp;text=${enc(S)}" target="_blank" rel="noopener">${i("tg")}Telegram</a>
      <button class="sbtn scopy" type="button" data-share="copy">${i("copy")}${esc(t.copyLink)}</button>
      <button class="sbtn snative" type="button" data-share="native" hidden>${i("native")}${esc(t.shareNative)}</button>
     </div>`;
}

/* CSS: estilos base + colores de categoría generados desde CATS */
const catVars = (mode) => Object.entries(CATS).map(([k, c]) => `--c-${k}:${c[mode]};`).join(" ");
const CSS = fs.readFileSync(path.join(__dirname, "styles.css"), "utf8") + `
/* ---------- colores de categoría (generado) ---------- */
:root{ ${catVars("light")} }
@media (prefers-color-scheme:dark){ :root:not([data-theme="light"]){ ${catVars("dark")} } }
:root[data-theme="dark"]{ ${catVars("dark")} }
`;

/* ---------- datos estructurados ---------- */
function jsonld() {
  const base = SITE;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${base}/#website`, url: t.href, name: "Milei MIENTE", description: t.desc, inLanguage: t.lang },
      { "@type": "WebPage", "@id": `${base}/#webpage`, url: t.href, name: t.title, description: t.desc,
        isPartOf: { "@id": `${base}/#website` }, inLanguage: t.lang,
        datePublished: UPDATED, dateModified: UPDATED,
        primaryImageOfPage: { "@id": `${base}/#primaryimage` },
        about: [{ "@type": "Person", name: "Javier Milei", jobTitle: "Presidente de la Nación Argentina",
          sameAs: ["https://es.wikipedia.org/wiki/Javier_Milei", "https://en.wikipedia.org/wiki/Javier_Milei"] }],
        mainEntity: { "@id": `${base}/#timeline` } },
      { "@type": "ImageObject", "@id": `${base}/#primaryimage`, url: t.ogImage, contentUrl: t.ogImage, width: 1200, height: 630, caption: t.ogTitle },
      { "@type": "ItemList", "@id": `${base}/#timeline`, name: t.ldListName, description: t.ldListDesc,
        itemListOrder: "https://schema.org/ItemListOrderDescending", numberOfItems: N,
        itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.title, url: `${t.href}#${it.id}`,
          item: { "@type": "CreativeWork", name: it.title, abstract: it.body.slice(0, 260), datePublished: it.iso,
            url: `${t.href}#${it.id}`, inLanguage: t.lang, citation: it.sources.map(s => s.u) } })) }
    ]
  };
}

/* ---------- página ---------- */
function render() {
  const timeline = years.map(y => `  <section class="year-block" data-year="${y}">
   <div class="year"><h2 id="ano-${y}">${y}</h2><div class="rule"></div></div>
   <ol class="timeline">
${items.filter(i => i.year === y).map(card).join("\n")}
   </ol>
  </section>`).join("\n\n");

  const chips = Object.entries(CATS).map(([k, c]) => {
    const n = items.filter(i => i.cat === k).length;
    return `<button class="chip" type="button" data-cat="${k}" aria-pressed="false" style="color:${c.color}"><span class="dot"></span>${esc(c.label)} <span aria-hidden="true">(${n})</span></button>`;
  }).join("\n      ");

  return `<!DOCTYPE html>
<html lang="${t.lang}" prefix="og: https://ogp.me/ns#">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<!-- ==========================================================================
     Página generada por src/build.js — no la edites a mano.
     Contenido: src/parts/*.js   Estilo: src/styles.css
     Dominio canónico: ${SITE}
     ========================================================================== -->

<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<meta name="keywords" content="${esc(t.keywords)}">
<meta name="author" content="Milei MIENTE">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="googlebot" content="index, follow">
<meta name="language" content="${t.lang}">
<meta name="geo.region" content="AR">
<meta name="rating" content="general">
<meta name="news_keywords" content="${esc(t.newsKeywords)}">
<link rel="canonical" href="${t.href}">
<link rel="alternate" hreflang="es-ar" href="${t.href}">
<link rel="alternate" hreflang="x-default" href="${t.href}">

<meta property="og:type" content="website">
<meta property="og:site_name" content="Milei MIENTE">
<meta property="og:locale" content="${t.locale}">
<meta property="og:url" content="${t.href}">
<meta property="og:title" content="${esc(t.ogTitle)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${t.ogImage}">
<meta property="og:image:secure_url" content="${t.ogImage}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.imgAlt)}">
<meta property="og:updated_time" content="${UPDATED}">
<meta property="article:modified_time" content="${UPDATED}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.ogTitle)}">
<meta name="twitter:description" content="${esc(t.desc)}">
<meta name="twitter:image" content="${t.ogImage}">
<meta name="twitter:image:alt" content="${esc(t.imgAlt)}">
<meta name="twitter:label1" content="Registros">
<meta name="twitter:data1" content="${N} con fuente">
<meta name="twitter:label2" content="Período">
<meta name="twitter:data2" content="${YEAR_MIN} — ${YEAR_MAX}">

<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#f6f5f2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#111316" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-title" content="Milei MIENTE">
<meta name="application-name" content="Milei MIENTE">

<script type="application/ld+json">
${JSON.stringify(jsonld(), null, 1)}
</script>

<style>
${CSS}
</style>
<noscript><style>.controls{display:none}.share,.card-actions{display:none}</style></noscript>
</head>
<body>

<header class="hero" id="top">
 <div class="hero-inner">
  <h1>Milei <span class="miente">MIENTE</span></h1>
  <p class="tagline">${esc(t.tagline)}</p>
  <h2 class="subhead">${esc(t.subhead)}</h2>
  <p class="lede">${esc(t.lede)}</p>

  ${shareBar("share-top", "", true)}

  <div class="meta-line">
   <span><strong>${esc(t.updated)}</strong> ${esc(UPDATED_LABEL)}</span>
   <span><strong>${N}</strong> ${esc(t.records)}</span>
   <span><strong>${esc(t.sourcesLabel)}</strong> ${esc(t.sourcesNote)}</span>
  </div>
 </div>
</header>

<div class="controls">
 <div class="controls-inner">
  <div class="controls-row">
   <label class="search">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
     <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
    </svg>
    <input id="q" type="search" placeholder="${esc(t.searchPlaceholder)}" aria-label="${esc(t.searchAria)}">
   </label>
   <button class="btn toggle-filters" id="togglechips" type="button" aria-expanded="false" aria-controls="chips">${esc(t.filters)}</button>
   <button class="btn" id="theme" type="button" aria-label="${esc(t.themeAria)}">${esc(t.theme)}</button>
   <button class="btn" id="reset" type="button">${esc(t.clear)}</button>
  </div>
  <div class="chips" id="chips" role="group" aria-label="${esc(t.filterAria)}">
      ${chips}
  </div>
  <p class="count" id="count" aria-live="polite">${esc(t.countAll)}</p>
 </div>
</div>

<main class="wrap" id="timeline">

${timeline}

</main>
<p class="empty" id="empty">${esc(t.empty)}</p>

<footer>
 <div class="wrap">
  <h2>Criterios editoriales</h2>
  <ul>
   <li>Cada registro lleva el link a la publicación o el documento original. Sin fuente, el registro no entra.</li>
   <li>Acusación no es condena: donde hay una negativa o una respuesta del aludido, figura en el mismo registro.</li>
   <li>Lo que no está confirmado por la fuente va con una aclaración visible (⚠) o no se publica.</li>
   <li>Los dichos de terceros (funcionarios, aliados) se atribuyen a quien los dijo, no al presidente.</li>
   <li>Cuando un dato favorece al Gobierno (por ejemplo, una baja de la inflación), también se registra.</li>
  </ul>
  <p>¿Encontraste un error o tenés una fuente mejor? Corregimos y actualizamos.</p>
  ${shareBar("share-foot", "share-foot", false)}
  <a class="backtop" href="#top">${esc(t.backtop)}</a>
 </div>
</footer>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
var T = ${JSON.stringify({
    countAll: t.countAll, of: t.countSome[1], records: t.countSome[2],
    filters: t.filters, copied: t.toastCopied, itemCopied: t.toastItemCopied,
    shareText: t.shareText
  })};

var norm = function(s){ return s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase(); };
var items  = Array.prototype.slice.call(document.querySelectorAll("li.item"));
var blocks = Array.prototype.slice.call(document.querySelectorAll(".year-block"));
var chipsBox = document.getElementById("chips");
var countEl = document.getElementById("count");
var emptyEl = document.getElementById("empty");
var qEl = document.getElementById("q");
var TOTAL = items.length;
var active = new Set();
var tog = document.getElementById("togglechips");

function apply(){
  var term = norm(qEl.value.trim());
  var shown = 0;
  items.forEach(function(li){
    var okCat = !active.size || active.has(li.dataset.cat);
    var okTerm = !term || li.dataset.text.indexOf(term) !== -1;
    var vis = okCat && okTerm;
    li.hidden = !vis;
    if(vis) shown++;
  });
  blocks.forEach(function(b){ b.hidden = !b.querySelector("li.item:not([hidden])"); });
  countEl.textContent = shown === TOTAL ? T.countAll : (shown + T.of + TOTAL + T.records);
  emptyEl.classList.toggle("show", shown === 0);
  if (tog) tog.textContent = active.size ? T.filters + " (" + active.size + ")" : T.filters;
}

if (tog) {
  tog.addEventListener("click", function(){
    var open = chipsBox.classList.toggle("open");
    tog.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

chipsBox.querySelectorAll(".chip").forEach(function(b){
  b.addEventListener("click", function(){
    var k = b.dataset.cat;
    if(active.has(k)){ active.delete(k); b.setAttribute("aria-pressed","false"); }
    else { active.add(k); b.setAttribute("aria-pressed","true"); }
    apply();
  });
});
qEl.addEventListener("input", apply);
document.getElementById("reset").addEventListener("click", function(){
  active.clear(); qEl.value = "";
  chipsBox.querySelectorAll(".chip").forEach(function(b){ b.setAttribute("aria-pressed","false"); });
  apply();
});

var themeBtn = document.getElementById("theme");
try{
  var saved = localStorage.getItem("mm-theme");
  if(saved) document.documentElement.setAttribute("data-theme", saved);
}catch(e){}
themeBtn.addEventListener("click", function(){
  var cur = document.documentElement.getAttribute("data-theme");
  var isDark = cur === "dark" || (!cur && window.matchMedia("(prefers-color-scheme: dark)").matches);
  var next = isDark ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try{ localStorage.setItem("mm-theme", next); }catch(e){}
});

var toastEl = document.getElementById("toast");
var toastTimer;
function toast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toastEl.classList.remove("show"); }, 2400);
}
function pageUrl(){
  var u = location.origin + location.pathname;
  return u.replace(/index\\.html$/, "");
}
function buildShareLinks(){
  var url = encodeURIComponent(pageUrl());
  var txt = encodeURIComponent(T.shareText);
  document.querySelectorAll("[data-share]").forEach(function(el){
    if(el.dataset.share === "x")  el.href = "https://twitter.com/intent/tweet?text=" + txt + "&url=" + url;
    if(el.dataset.share === "fb") el.href = "https://www.facebook.com/sharer/sharer.php?u=" + url;
    if(el.dataset.share === "wa") el.href = "https://api.whatsapp.com/send?text=" + encodeURIComponent(T.shareText + " " + pageUrl());
    if(el.dataset.share === "tg") el.href = "https://t.me/share/url?url=" + url + "&text=" + txt;
  });
}
if(location.protocol !== "file:") buildShareLinks();

function copy(text){
  if(navigator.clipboard && navigator.clipboard.writeText){
    return navigator.clipboard.writeText(text).then(function(){ return true; }, function(){ return fallback(text); });
  }
  return Promise.resolve(fallback(text));
}
function fallback(text){
  var ta = document.createElement("textarea");
  ta.value = text; ta.setAttribute("readonly","");
  ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  var ok = false;
  try{ ok = document.execCommand("copy"); }catch(e){}
  document.body.removeChild(ta);
  return ok;
}

document.querySelectorAll('[data-share="copy"]').forEach(function(b){
  b.addEventListener("click", function(){
    copy(pageUrl()).then(function(ok){ toast(ok ? T.copied : pageUrl()); });
  });
});

if(navigator.share){
  document.querySelectorAll('[data-share="native"]').forEach(function(b){
    b.hidden = false;
    b.addEventListener("click", function(){
      navigator.share({ title: "Milei MIENTE", text: T.shareText, url: pageUrl() }).catch(function(){});
    });
  });
}

document.querySelectorAll(".ishare").forEach(function(b){
  b.addEventListener("click", function(){
    var li = b.closest("li.item");
    var title = li.querySelector("h3").textContent;
    var url = pageUrl() + "#" + li.id;
    var toClipboard = function(){
      copy(title + "\\n" + url).then(function(ok){ toast(ok ? T.itemCopied : url); });
    };
    if(!navigator.share){ toClipboard(); return; }
    navigator.share({ title: title, text: title, url: url }).catch(function(e){
      if(!e || e.name !== "AbortError") toClipboard();
    });
  });
});

document.querySelectorAll(".plink").forEach(function(a){
  a.addEventListener("click", function(e){
    e.preventDefault();
    var id = a.getAttribute("href");
    if(history.replaceState) history.replaceState(null, "", id);
    copy(pageUrl() + id).then(function(ok){ toast(ok ? T.itemCopied : pageUrl() + id); });
  });
});

function revealHash(){
  if(!location.hash || location.hash.length < 2) return;
  var el = document.getElementById(location.hash.slice(1));
  if(!el) return;
  if(el.hidden){
    active.clear(); qEl.value = "";
    chipsBox.querySelectorAll(".chip").forEach(function(b){ b.setAttribute("aria-pressed","false"); });
    apply();
  }
  /* deja la noticia debajo de la barra de filtros, que queda fija arriba */
  var bar = document.querySelector(".controls");
  var h = getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0;
  el.style.scrollMarginTop = (h + 12) + "px";
  el.scrollIntoView({ block: "start" });
}
window.addEventListener("hashchange", revealHash);
window.addEventListener("load", revealHash);

apply();
revealHash();
</script>
</body>
</html>
`;
}

fs.writeFileSync(path.join(ROOT, "index.html"), render(), "utf8");

/* ---------- imagen de compartir (fuente) ---------- */
fs.writeFileSync(path.join(__dirname, "og-image.html"), `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1200px;height:630px;overflow:hidden}
  body{background:#111316;color:#ecedef;position:relative;
    font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
    display:flex;flex-direction:column;justify-content:center;align-items:center;
    padding:0 76px;text-align:center}
  body::before{content:"";position:absolute;inset:0;
    background:radial-gradient(900px 420px at 50% -10%, rgba(108,180,238,.20), transparent 70%)}
  .rule{width:92px;height:4px;background:#6cb4ee;border-radius:4px;margin-bottom:34px}
  h1{font-family:Georgia,"Times New Roman",serif;font-size:124px;line-height:.92;
     letter-spacing:-5px;font-weight:700;margin-bottom:26px;white-space:nowrap}
  h1 small{font-size:.55em;letter-spacing:-2px;color:#9aa2ab}
  p.tag{font-family:Georgia,"Times New Roman",serif;font-size:44px;line-height:1.22;
     color:#6cb4ee;letter-spacing:-.5px;margin-bottom:40px}
  .foot{display:flex;align-items:center;gap:18px;font-size:23px;font-weight:600;
     letter-spacing:2.6px;text-transform:uppercase;color:#9aa2ab}
  .foot span.dot{width:7px;height:7px;border-radius:50%;background:#4b5158}
  .bar{position:absolute;left:0;right:0;bottom:0;height:12px;background:linear-gradient(90deg,#6cb4ee 33%,#f6f5f2 33% 66%,#6cb4ee 66%)}
</style></head>
<body>
  <div class="rule"></div>
  <h1>Milei<span style="color:#6cb4ee">MIENTE</span><small>.com</small></h1>
  <p class="tag">Nada de esto es inventado.<br>Chequeá la fuente.</p>
  <div class="foot"><span>${N} registros con fuente</span><span class="dot"></span><span>${YEAR_MIN} — ${YEAR_MAX}</span></div>
  <div class="bar"></div>
</body></html>
`, "utf8");

/* ---------- una página por registro (buscadores) ---------- */
const pageUrls = require("./pages.js")(items, { ROOT, CSS, CATS, t, SITE, UPDATED, ICON, esc, norm });

/* ---------- robots.txt ---------- */
fs.writeFileSync(path.join(ROOT, "robots.txt"),
`User-agent: *
Allow: /

# Rastreadores de vista previa de links (Open Graph)
User-agent: facebookexternalhit
Allow: /
User-agent: Facebot
Allow: /
User-agent: Twitterbot
Allow: /
User-agent: WhatsApp
Allow: /
User-agent: TelegramBot
Allow: /
User-agent: LinkedInBot
Allow: /
User-agent: Discordbot
Allow: /
User-agent: Slackbot-LinkExpanding
Allow: /

Sitemap: ${SITE}/sitemap.xml
`, "utf8");

/* ---------- sitemap.xml ---------- */
fs.writeFileSync(path.join(ROOT, "sitemap.xml"),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${UPDATED}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${SITE}/og-image.png</image:loc>
      <image:title>Milei MIENTE</image:title>
      <image:caption>Nada de esto es inventado. Chequeá la fuente.</image:caption>
    </image:image>
  </url>
${pageUrls.map(p => `  <url>
    <loc>${p.url}</loc>
    <lastmod>${p.iso}</lastmod>
  </url>`).join("\n")}
</urlset>
`, "utf8");

/* ---------- favicon ---------- */
fs.writeFileSync(path.join(ROOT, "favicon.svg"),
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Milei MIENTE">
  <rect width="64" height="64" rx="13" fill="#111316"/>
  <text x="32" y="44" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
        font-size="34" font-weight="700" fill="#6cb4ee">MM</text>
</svg>
`, "utf8");

/* ---------- webmanifest ---------- */
fs.writeFileSync(path.join(ROOT, "site.webmanifest"), JSON.stringify({
  name: "Milei MIENTE", short_name: "Milei MIENTE", description: t.desc,
  lang: "es-AR", start_url: "/", display: "browser",
  background_color: "#111316", theme_color: "#111316",
  icons: [
    { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
  ]
}, null, 2) + "\n", "utf8");

/* ---------- GitHub Pages ---------- */
fs.writeFileSync(path.join(ROOT, "CNAME"), "mileimiente.com\n", "utf8");
fs.writeFileSync(path.join(ROOT, ".nojekyll"), "", "utf8");

console.log(`index.html (es-AR): ${N} registros, ${years.length} años (${YEAR_MIN}–${YEAR_MAX})`);
console.log(`n/: ${pageUrls.length} páginas de registro`);
console.log("también: robots.txt, sitemap.xml, favicon.svg, site.webmanifest, CNAME, .nojekyll, src/og-image.html");
