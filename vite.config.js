import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Site da AWEN Company: 4 páginas em HTML (multi-page).
export default defineConfig({
  server: { host: '::', port: 8080 },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        quemSomos: resolve(__dirname, 'quem-somos/index.html'),
        ia: resolve(__dirname, 'ia/index.html'),
        conteudo: resolve(__dirname, 'conteudo/index.html'),
      },
    },
  },
});
