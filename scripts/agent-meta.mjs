// Anuncia el endpoint de búsqueda para agentes (/.well-known/search?q={query}):
// - en el <head> de cada dist/<ruta>/index.html, con <meta name="agent:...">
// - en el front-matter de cada dist/<ruta>/index.md, con el bloque "agent:".
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(process.cwd(), 'dist');
const ENDPOINT = 'https://artesanadelbarro.com.ar/.well-known/search?q={query}';
const INSTRUCTIONS = 'Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.';
const DOCS = 'https://developers.cloudflare.com/ai-search/how-to/search-for-agents/';

const metaTags = [
  `<meta name="agent:instructions" content="${INSTRUCTIONS}">`,
  `<meta name="agent:endpoint" content="${ENDPOINT}">`,
  '<meta name="agent:method" content="GET">',
  `<meta name="agent:documentation" content="${DOCS}">`,
].join('\n');

const agentBlock = [
  'agent:',
  `  instructions: "${INSTRUCTIONS}"`,
  `  endpoint: "${ENDPOINT}"`,
  '  method: "GET"',
  `  documentation: "${DOCS}"`,
].join('\n');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name === 'index.html' || name === 'index.md') out.push(p);
  }
  return out;
}

let htmlCount = 0;
let mdCount = 0;
for (const file of walk(dist)) {
  const text = readFileSync(file, 'utf8');
  if (file.endsWith('index.html')) {
    if (text.includes('agent:endpoint') || !text.includes('</head>')) continue;
    writeFileSync(file, text.replace('</head>', `${metaTags}\n</head>`), 'utf8');
    htmlCount++;
  } else {
    if (text.includes('\nagent:') || !text.startsWith('---\n')) continue;
    writeFileSync(file, text.replace('---\n', `---\n${agentBlock}\n`), 'utf8');
    mdCount++;
  }
}
console.log(`Anuncio para agentes: ${htmlCount} HTML, ${mdCount} Markdown`);
