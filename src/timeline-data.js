/* Fuente de datos de la línea de tiempo. Los registros viven en src/parts/*.js
   (un archivo por tema). Editá ahí y corré: node src/build.js */
const fs = require("fs");
const path = require("path");

const CATS = {
  libra:      { label: "Criptoestafa $LIBRA",             light: "#7c3aed", dark: "#c4b5fd" },
  karina:     { label: "Karina y el círculo íntimo",      light: "#be123c", dark: "#fda4af" },
  coimas:     { label: "Coimas y corrupción",             light: "#b45309", dark: "#fcd34d" },
  justicia:   { label: "Justicia y Corte Suprema",        light: "#4338ca", dark: "#a5b4fc" },
  economia:   { label: "Economía y promesas",             light: "#0f766e", dark: "#5eead4" },
  deuda:      { label: "Deuda, FMI y Estados Unidos",     light: "#0e7490", dark: "#67e8f9" },
  jubilados:  { label: "Jubilados y discapacidad",        light: "#a16207", dark: "#fde68a" },
  educacion:  { label: "Universidades y salud",           light: "#15803d", dark: "#86efac" },
  dichos:     { label: "Insultos y declaraciones",        light: "#b91c1c", dark: "#fca5a5" },
  prensa:     { label: "Prensa y libertad de expresión",  light: "#1d4ed8", dark: "#93c5fd" },
  ddhh:       { label: "Dictadura y derechos humanos",    light: "#64748b", dark: "#cbd5e1" },
  genero:     { label: "Mujeres y diversidad",            light: "#db2777", dark: "#f9a8d4" },
  seguridad:  { label: "Seguridad y protesta",            light: "#a21caf", dark: "#f0abfc" },
  exterior:   { label: "Política exterior",               light: "#0369a1", dark: "#7dd3fc" },
  trabajo:    { label: "Trabajo y reforma laboral",       light: "#047857", dark: "#6ee7b7" },
  elecciones: { label: "Elecciones y poder",              light: "#9a3412", dark: "#fdba74" }
};
Object.keys(CATS).forEach(k => { CATS[k].color = `var(--c-${k})`; });

const dir = path.join(__dirname, "parts");
const ITEMS = fs.readdirSync(dir).filter(f => /^parte\d+\.js$/.test(f)).sort()
  .flatMap(f => require(path.join(dir, f)));

module.exports = { CATS, ITEMS };
