// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://artesanadelbarro.com.ar',
  trailingSlash: 'always',
  build: { format: 'directory' },
});