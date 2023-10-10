import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import { resolve } from 'path';
import ViteTsConfigPathsPlugin from 'vite-tsconfig-paths';
import svgx from '@svgx/vite-plugin-react';

export default defineConfig({
  cacheDir: '../../node_modules/.vite/merchant',

  server: {
    port: 4200,
    host: 'localhost',
    fs: {
      // اضافه کردن مسیرهای مجاز برای استفاده در Vite
      allow: ['../../libs/assets/src'],
    },
  },

  preview: {
    port: 4300,
    host: 'localhost',
  },

  plugins: [
    react(),
    svgx({
      optimize: true,
      svgoConfig: {
        multipass: true,
      },
    }),
    nxViteTsPaths(),
    ViteTsConfigPathsPlugin({
      root: '../../',
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },

  test: {
    globals: true,
    cache: { dir: '../../node_modules/.vitest' },
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
  },
});
