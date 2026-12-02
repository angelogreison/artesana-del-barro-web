// Genera una versión en Markdown de cada página de dist/ (dist/<ruta>/index.md),
// a partir del contenido de <main>. La Pages Function functions/_middleware.js
// sirve estos archivos cuando la petición trae "Accept: text/markdown".
// Sin dependencias: las páginas del sitio son simples (títulos, párrafos, listas, enlaces).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, relative, sep, dirname } from 'node:path';

const SITE = 'https://artesanadelbarro.com.ar';
const dist = resolve(process.cwd(), 'dist');

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»', iexcl: '¡', iquest: '¿', copy: '©', reg: '®', middot: '·', bull: '•' };

function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (n in NAMED ? NAMED[n] : m));
}

function absHref(href) {
  if (!href || href.startsWith('#')) return null;
  if (href.startsWith('/')) return SITE + href;
  return href;
}

function stripTags(s) {
  return s.replace(/<[^>]+>/g, '');
}

function convertMain(html) {
  let s = html;
  // Quitar lo que no es contenido
  s = s.replace(/<(script|style|svg|noscript|iframe|form|button|select|textarea|template)[\s\S]*?<\/\1>/gi, '');
  s = s.replace(/<nav[^>]*class="crumbs"[\s\S]*?<\/nav>/gi, '');
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  // Ticker de cupos: el HTML trae el contenido duplicado para la animación; dejamos una sola copia
  s = s.replace(/<div class="bh-ticker-track">([\s\S]*?)<\/div>/g, (whole, inner) => {
    const first = inner.indexOf('<span class="bh-tick-set">');
    const second = inner.indexOf('<span class="bh-tick-set">', first + 1);
    return second > 0 ? `<div>${inner.slice(0, second)}</div>` : whole;
  });
  s = s.replace(/<span class="bh-dot[^"]*"><\/span>/g, '');
  s = s.replace(/(&nbsp;){4}/g, ' · ').replace(/&nbsp;/g, ' ');
  // Inline: enlaces, imágenes, énfasis
  s = s.replace(/<img\b[^>]*>/gi, (tag) => {
    const alt = (tag.match(/alt="([^"]*)"/i) || [])[1] || '';
    const src = (tag.match(/src="([^"]*)"/i) || [])[1] || '';
    return alt ? `![${decode(alt)}](${absHref(src) || src})` : '';
  });
  s = s.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, (whole, inner) => {
    const href = (whole.match(/href="([^"]*)"/i) || [])[1];
    const text = decode(stripTags(inner)).replace(/\s+/g, ' ').trim();
    const abs = absHref(href);
    if (!text) return '';
    return abs ? `[${text}](${abs})` : text;
  });
  s = s.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => {
    const t = stripTags(inner).trim();
    return t ? `**${t}**` : '';
  });
  s = s.replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => {
    const t = stripTags(inner).trim();
    return t ? `*${t}*` : '';
  });
  // Bloques
  s = s.replace(/<h([1-6])\b[^>]*>/gi, (_, n) => `\n\n${'#'.repeat(Number(n))} `);
  s = s.replace(/<\/h[1-6]>/gi, '\n\n');
  s = s.replace(/<li\b[^>]*>/gi, '\n- ');
  s = s.replace(/<\/li>/gi, '');
  s = s.replace(/<br\s*\/?>/gi, '  \n');
  s = s.replace(/<\/?(p|ul|ol|div|section|article|header|footer|blockquote|figure|figcaption|dl|dt|dd|table|tr|td|th|details|summary)\b[^>]*>/gi, '\n\n');
  // Resto de etiquetas fuera
  s = stripTags(s);
  s = decode(s);
  // Limpieza de espacios
  s = s
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^- \s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return s;
}

function meta(html, re) {
  const m = html.match(re);
  return m ? decode(m[1]).trim() : '';
}

function pageToMarkdown(html, pathFromRoot) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!main) return null;
  const title = meta(html, /<title>([\s\S]*?)<\/title>/i);
  const description = meta(html, /<meta name="description" content="([^"]*)"/i);
  const urlPath = '/' + pathFromRoot.split(sep).slice(0, -1).join('/');
  const canonical = meta(html, /<link rel="canonical" href="([^"]*)"/i) || SITE + (urlPath === '/' ? '/' : urlPath.replace(/\/?$/, '/'));
  const body = convertMain(main[1]);
  const front = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `url: ${JSON.stringify(canonical)}`,
    '---',
    '',
  ].join('\n');
  return front + body + '\n';
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name === 'index.html') out.push(p);
  }
  return out;
}

let count = 0;
for (const file of walk(dist)) {
  const rel = relative(dist, file);
  const md = pageToMarkdown(readFileSync(file, 'utf8'), rel);
  if (!md) continue;
  writeFileSync(join(dirname(file), 'index.md'), md, 'utf8');
  count++;
}
console.log(`Markdown generado: ${count} páginas`);
