// Agrega datos estructurados BreadcrumbList (JSON-LD) a cada página de dist/
// que tenga migas de pan (<nav class="crumbs">). Usa las mismas migas visibles,
// así el marcado siempre coincide con lo que ve el visitante.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SITE = 'https://artesanadelbarro.com.ar';
const dist = resolve(process.cwd(), 'dist');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name === 'index.html') out.push(p);
  }
  return out;
}

function decode(s) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}

let count = 0;
for (const file of walk(dist)) {
  const html = readFileSync(file, 'utf8');
  const ya = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].some((m) => /"@type":\s*"BreadcrumbList"/.test(m[1]));
  if (ya) continue;
  const nav = html.match(/<nav class="crumbs"[^>]*>\s*<ol>([\s\S]*?)<\/ol>/);
  if (!nav) continue;
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const items = [...nav[1].matchAll(/<li>(?:<a href="([^"]+)">([^<]+)<\/a>|([^<]+))<\/li>/g)].map((m) => ({
    href: m[1],
    name: decode(m[2] || m[3] || ''),
  }));
  if (items.length < 2) continue;
  const list = items.map((it, i) => {
    const isLast = i === items.length - 1;
    const url = isLast ? (canonical || SITE + '/') : (it.href.startsWith('http') ? it.href : SITE + it.href);
    return { '@type': 'ListItem', position: i + 1, name: it.name, item: url };
  });
  const json = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list });
  const tag = `<script type="application/ld+json">${json}</script>`;
  writeFileSync(file, html.replace('</head>', `${tag}\n</head>`), 'utf8');
  count++;
}
console.log(`BreadcrumbList agregado: ${count} páginas`);
