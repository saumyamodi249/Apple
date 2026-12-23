import { resolve } from 'path';
import { readFileSync, existsSync, mkdirSync, copyFileSync } from 'fs';
import { defineConfig } from 'vite';

function serveSrcCssAndJs() {
  const srcDir = resolve(import.meta.dirname, 'src');
  return {
    name: 'serve-src-css-js',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0];
        if (cleanUrl.startsWith('/css/') || cleanUrl.startsWith('/js/')) {
          const filePath = resolve(srcDir, cleanUrl.slice(1));
          if (filePath.startsWith(srcDir) && existsSync(filePath)) {
            res.setHeader(
              'Content-Type',
              cleanUrl.endsWith('.css') ? 'text/css; charset=utf-8' : 'application/javascript; charset=utf-8'
            );
            res.end(readFileSync(filePath));
            return;
          }
        }
        next();
      });
    },
    writeBundle() {
      const distCssDir = resolve(import.meta.dirname, 'dist/css');
      const distJsDir = resolve(import.meta.dirname, 'dist/js');
      mkdirSync(distCssDir, { recursive: true });
      mkdirSync(distJsDir, { recursive: true });
      copyFileSync(resolve(srcDir, 'css/style.css'), resolve(distCssDir, 'style.css'));
      copyFileSync(resolve(srcDir, 'js/script.js'), resolve(distJsDir, 'script.js'));
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  root: 'src/pages',
  publicDir: '../../public',
  plugins: [serveSrcCssAndJs()],
  build: {
    outDir: '../../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'src/pages/index.html'),
        about: resolve(import.meta.dirname, 'src/pages/about.html'),
        categories: resolve(import.meta.dirname, 'src/pages/categories.html'),
        checkout: resolve(import.meta.dirname, 'src/pages/checkout.html'),
        login: resolve(import.meta.dirname, 'src/pages/login.html'),
        payment: resolve(import.meta.dirname, 'src/pages/payment.html'),
        profile: resolve(import.meta.dirname, 'src/pages/profile.html'),
        signup: resolve(import.meta.dirname, 'src/pages/signup.html'),
      },
    },
  },
});
