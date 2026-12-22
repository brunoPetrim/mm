# Mileimiente

Sitio estático (HTML único, sin dependencias) con una línea de tiempo de episodios, investigaciones,
promesas y declaraciones del presidente Javier Milei, su gobierno y su entorno. Cada registro lleva
links a fuentes periodísticas u oficiales. Todo en español rioplatense. Misma lógica y diseño que flaviomente.

## Estructura
- `src/parts/parteN.js` — CONTENIDO (un archivo por tema). Formato de cada registro: `year, date, sort, cat, title, body, quote?, flag?, sources[{t,u}]`.
- `src/timeline-data.js` — categorías (`CATS`) y unión de las partes.
- `src/styles.css` — estilo. `src/build.js` — generador.
- `index.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `site.webmanifest`, `CNAME`, `.nojekyll` — GENERADOS.
- `og-image.png` / `apple-touch-icon.png` — rasterizados con Edge headless desde `src/og-image.html` / `src/icon.html`.

## Editar y publicar
1. Editá/agregá registros en `src/parts/*.js`, después corré `node src/build.js`.
2. Si cambió la cantidad de registros, rehacé `og-image.png` (ver comando en el README de flaviomente).
3. Subí la carpeta a un repo de GitHub y activá Pages (rama main, raíz). El `CNAME` ya apunta a `mileimiente.com`.
   Actualizá `UPDATED`/`UPDATED_LABEL` en `src/build.js` en cada actualización.

## Criterios editoriales
- Sin fuente, no hay registro. Acusación no es condena: la respuesta del aludido va en el mismo registro.
- Lo no confirmado lleva `flag` visible. Dichos de terceros se atribuyen a quien los dijo.
- Los datos favorables al Gobierno también se registran.
