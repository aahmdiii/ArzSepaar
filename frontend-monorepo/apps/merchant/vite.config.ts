import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {nxViteTsPaths} from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import {resolve} from "path";
import ViteTsConfigPathsPlugin from 'vite-tsconfig-paths';
export default defineConfig({
  cacheDir: '../../node_modules/.vite/merchant',

  server: {
    port: 4200,
    host: 'localhost',
  },

  preview: {
    port: 4300,
    host: 'localhost',
  },

  plugins: [react(), nxViteTsPaths(),ViteTsConfigPathsPlugin({
    root: '../../',
  }),],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },

  test: {
    globals: true,
    cache: {dir: '../../node_modules/.vitest'},
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
  },
});
