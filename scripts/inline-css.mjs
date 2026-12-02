// Incrusta en cada HTML de dist/ las hojas de estilo que bloquean el render
// (site.css, fonts.css, home-bauhaus.css), para eliminar las idas y vueltas de red
// que retrasan el primer pintado en móvil. Los archivos de dist/assets/css siguen existiendo.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(process.cwd(), 'dist');
const cssDir = join(dist, 'assets', 'css');
const names = ['site', 'fonts', 'home-bauhaus'];
const cache = {};
for (const n of names) cache[n] = readFileSync(join(cssDir, `${n}.css`), 'utf8');

const linkRe = /<link rel="stylesheet" href="\/assets\/css\/(site|fonts|home-bauhaus)\.css\?v=[^"]*">/g;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

let pages = 0, inlined = 0;
for (const file of walk(dist)) {
  const html = readFileSync(file, 'utf8');
  let count = 0;
  const out = html.replace(linkRe, (_, n) => { count++; return `<style>${cache[n]}</style>`; });
  if (count) { writeFileSync(file, out, 'utf8'); pages++; inlined += count; }
}
console.log(`CSS incrustado: ${inlined} hojas en ${pages} páginas`);
