# Artesana del Barro · sitio web

Sitio del taller de cerámica Artesana del Barro (Caballito, CABA), hecho con [Astro](https://astro.build).

## Cómo funciona

- `src/pages/`: cada carpeta o archivo es una página del sitio.
- `src/components/`: cabecera, pie y botón de WhatsApp.
- `public/`: imágenes, CSS, JavaScript y archivos del sitio (`sitemap.xml`, `_redirects`, `robots.txt`).

## Probar en tu computadora

Necesitás Node.js 22.23.4 o superior.

```sh
npm install
npm run dev      # servidor local en http://localhost:4321
npm run build    # genera la versión final en dist/
```

## Publicación

Se publica con Cloudflare Pages: comando de build `npm run build`, carpeta de salida `dist`.