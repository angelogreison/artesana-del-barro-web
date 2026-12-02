// Negociación de contenido: si la petición pide "Accept: text/markdown",
// devuelve la versión Markdown generada en el build (scripts/build-markdown.mjs).
// Si no, devuelve la página HTML de siempre. Todas las respuestas llevan "Vary: Accept".
const MD_TYPE = 'text/markdown; charset=utf-8';

function withVary(res) {
  const headers = new Headers(res.headers);
  const vary = headers.get('Vary');
  if (!vary || !/\baccept\b/i.test(vary)) headers.set('Vary', vary ? `${vary}, Accept` : 'Accept');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);
  const wantsMarkdown = (request.headers.get('Accept') || '').toLowerCase().includes('text/markdown');

  // Solo páginas (no archivos con extensión) y solo GET/HEAD
  const isPage = !/\.[a-z0-9]+$/i.test(url.pathname);
  if (!wantsMarkdown || !isPage || !['GET', 'HEAD'].includes(request.method) || !env.ASSETS) {
    return withVary(await next());
  }

  let path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
  const mdRes = await env.ASSETS.fetch(new URL(path + 'index.md', url));
  if (!mdRes.ok) return withVary(await next());

  const body = await mdRes.text();
  const headers = new Headers({
    'Content-Type': MD_TYPE,
    'Cache-Control': 'public, max-age=3600',
    'Vary': 'Accept',
    'x-markdown-tokens': String(Math.ceil(body.length / 4)),
    'Content-Signal': 'search=yes, ai-train=yes, ai-input=yes',
  });
  return new Response(request.method === 'HEAD' ? null : body, { status: 200, headers });
}
