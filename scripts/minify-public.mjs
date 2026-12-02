// Compacta el CSS y el JavaScript de dist/assets después del build (sin cambiar los archivos de public/).
import { transform } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const root = resolve(process.cwd(), 'dist', 'assets');
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (['.css', '.js'].includes(extname(p))) files.push(p);
  }
})(root);

let before = 0, after = 0;
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const loader = extname(file) === '.css' ? 'css' : 'js';
  const out = await transform(src, { loader, minifyWhitespace: true, minifySyntax: true, legalComments: 'none' });
  writeFileSync(file, out.code, 'utf8');
  before += Buffer.byteLength(src); after += Buffer.byteLength(out.code);
}
console.log(`Compactado: ${files.length} archivos, ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);