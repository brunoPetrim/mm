# Milei MIENTE (mileimiente.com)

Site estático em **espanhol argentino (rioplatense)**: linha do tempo de episódios, investigações, promessas e declarações do presidente Javier Milei, seu governo e seu entorno. Cada registro tem links para fontes confiáveis. Cada registro segue o mesmo molde: data, tema, título, texto, citação/ressalva opcionais e fontes. Hospedagem: GitHub Pages, repositório `brunoPetrim/mm`, domínio `mileimiente.com` (DNS no Network Solutions: 4 registros A do GitHub no `@` + CNAME `www` → `brunopetrim.github.io`).

## Regras de segurança (vêm do CLAUDE.md global do Bruno)
- Nunca executar código de terceiros sem revisar e sem pedido explícito. "Analisar/ver/revisar" = só leitura.
- Pesquisa na web = só ler. Nada baixado da web é executado. Antes de `node` em arquivos de dados escritos por subagentes, rodar `node --check` e grep por `require|process|eval|child_process`.
- Rodar `node src/build.js` é seguro (código escrito nesta sessão, só gera arquivos).

## Estrutura
- `src/parts/parteN.js` — **CONTEÚDO**, um arquivo por tema (`module.exports = [ ... ]`). Editar aqui.
- `src/timeline-data.js` — categorias (`CATS`: label + cor clara/escura) e união automática de `parts/parte*.js`.
- `src/styles.css` — estilo (acento azul-celeste; cores de categoria são geradas pelo build).
- `src/build.js` — gerador. Valida: categoria existente, ao menos 1 fonte, URL http(s). Gera `index.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `site.webmanifest`, `CNAME`, `.nojekyll`, `src/og-image.html`.
- `src/pages.js` — gera uma página por registro em `n/<slug>/` (GERADAS; só para busca, entram no sitemap). O `index.html` não linka para elas.
- `src/slugs.json` — endereços fixos dessas páginas; vai para o repositório, não apagar.
- `og-image.png` e `apple-touch-icon.png` — rasterizados com Edge headless a partir de `src/og-image.html` e `src/icon.html`. Refazer o `og-image.png` quando a contagem de registros mudar:
  `"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot="C:/dev/mm/og-image.png" "file:///C:/dev/mm/src/og-image.html"`
- `index.html` e demais arquivos na raiz são GERADOS: não editar à mão.

## Fluxo
1. Editar/adicionar registros em `src/parts/*.js`.
2. Atualizar `UPDATED` e `UPDATED_LABEL` no topo de `src/build.js`.
3. `node src/build.js` → conferir a contagem → refazer `og-image.png` se mudou.
   - **Regra geral:** toda notícia nova ganha a sua página em `n/<slug>/` e entra no `sitemap.xml`. O build faz isso sozinho: conferir que o número de páginas é igual ao de registros. O compartilhamento no `index.html` continua com âncora (`#`), sem apontar para `n/`.
4. **O Claude nunca faz commit nem push.** Isso é sempre feito pelo Bruno; não executar e não oferecer.

## Formato de registro
```js
{ year: 2025, date: "14 de febrero de 2025", sort: "2025-02-14", cat: "libra",
  title: "...", body: "2 a 5 frases", quote: { t: "...", c: "Javier Milei, meio, data" } /*opcional*/,
  flag: "Frase completa com ponto. Ressalva visível." /*opcional; a 1ª frase sai em negrito*/,
  sources: [ { t: "Medio — título", u: "https://..." } ] }
```
Categorias: libra, karina, coimas, justicia, economia, deuda, jubilados, educacion, dichos, prensa, ddhh, genero, seguridad, exterior, trabajo, elecciones. (Nova categoria: adicionar em `CATS`.)

## Regras editoriais
- Sem fonte não há registro; URLs reais, copiadas de páginas/resultados, **nunca inventadas nem montadas de memória**.
- Acusação não é condenação: estado atual da causa + resposta do citado no mesmo registro.
- O que não estiver confirmado vai em `flag` ou não entra. Falas de terceiros (Karina, Adorni, Espert…) são atribuídas a eles, não a Milei. Título entre aspas só se for citação textual.
- Dados favoráveis ao governo também entram (ex.: queda da inflação/pobreza), para o site ser confiável.
- Títulos chamativos mas fiéis à fonte; nada além do que a fonte diz.
- Texto todo em espanhol argentino (voseo na interface: "Chequeá la fuente", "Buscá", "Compartí"). Fontes: muitas locais argentinas (Chequeado, La Nación, Perfil, Infobae, Cronista, Ámbito, Letra P, Tiempo Argentino, BA Times/Herald, Boletín Oficial, INDEC) **e** internacionais em inglês (Reuters, AP, Bloomberg, Al Jazeera, NBC, CPJ, RSF, Guardian, FT…). Mirar 2–4 fontes por registro.

## Estado atual (22/12/2026)
- 153 registros, 2020–2026 (≈59 em 2025, ≈67 em 2026; poucos antes de 2023).
- Links checados com curl em 21/12/2026: 6 deram 404 e foram removidos; ~30 deram 403/timeout/502/429 (provável bloqueio a bots, vale abrir à mão).
- Pontos fracos conhecidos: poucas fontes em inglês em justiça e segurança (quase sem Reuters/AP/Guardian); faltam links oficiais de dívida (Economía/BCRA); faltam registros 2016–2022; alguns registros usam datas aproximadas (ver `flag`s: Osprera, ação em NY, bônus etc.).
- Registros sensíveis a revisar com olho editorial: causas judiciais ($LIBRA sobreseída, ANDIS, Espert, Adorni).

## Como foi feito (para repetir a pesquisa)
Pesquisa feita por 6 subagentes em paralelo, um por grupo de temas, cada um escrevendo seu `parteN.js` (restrição: só ler a web e escrever o arquivo). Em novas rodadas: dar a cada agente o tema, as regras editoriais acima, as chaves de categoria permitidas e o formato; pedir lista dos descartados e das URLs que só viu em resultados de busca; depois validar sintaxe, rodar o build e checar os links.

## Pegadinhas
- Resultados de busca costumam mostrar datas de 2026 erradas em páginas de 2025: usar a data do conteúdo/URL.
- `build.js` usa `__dirname`, então funciona em qualquer pasta; os caminhos do HTML (`/favicon.svg`) só funcionam na raiz de um domínio (por isso `brunopetrim.github.io/mm/` pode aparecer sem ícone/preview até o domínio próprio valer).
- A pasta antiga `c:\dev\mileimiente` é uma cópia obsoleta: trabalhar só em `c:\dev\mm`.
