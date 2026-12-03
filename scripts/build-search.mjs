// Genera dist/search-index.json: el índice que usa el endpoint /.well-known/search.
// Se construye a partir de dist/<ruta>/index.md (ya generados por build-markdown.mjs).
// Solo incluye páginas indexables: se excluyen /formularios/ (privadas, noindex) y la 404.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';

const SITE = 'https://artesanadelbarro.com.ar';
const dist = resolve(process.cwd(), 'dist');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name === 'index.md') out.push(p);
  }
  return out;
}

function field(front, key) {
  const m = front.match(new RegExp(`^${key}: (.*)$`, 'm'));
  if (!m) return '';
  try { return JSON.parse(m[1]); } catch { return m[1].replace(/^"|"$/g, ''); }
}

const docs = [];
for (const file of walk(dist)) {
  const rel = relative(dist, file).split(sep).join('/');
  const raw = readFileSync(file, 'utf8');
  const parts = raw.split(/^---$/m);
  if (parts.length < 3) continue;
  const front = parts[1];
  const body = parts.slice(2).join('---').trim();
  const url = field(front, 'url');
  if (!url || url.includes('/formularios/')) continue; // privadas: fuera del buscador
  if (rel.startsWith('404')) continue;
  docs.push({
    url,
    title: field(front, 'title'),
    description: field(front, 'description'),
    body,
  });
}

docs.sort((a, b) => a.url.localeCompare(b.url));
writeFileSync(join(dist, 'search-index.json'), JSON.stringify({ site: SITE, docs }), 'utf8');
console.log(`Índice de búsqueda: ${docs.length} páginas`);
