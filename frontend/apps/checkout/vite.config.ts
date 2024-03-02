import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import { resolve } from 'path';
import ViteTsConfigPathsPlugin from 'vite-tsconfig-paths';
import svgx from '@svgx/vite-plugin-react';

export default defineConfig({
  root: __dirname,
  build: {
    outDir: '../../../dist/apps/checkout',
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  cacheDir: '../../node_modules/.vite/checkout',

  server: {
    port: 4200,
    host: 'localhost',
    fs: {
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
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/apps/checkout',
      provider: 'v8',
    },
    globals: true,
    cache: { dir: '../../node_modules/.vitest' },
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
  },
});
