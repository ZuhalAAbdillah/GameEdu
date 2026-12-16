/* global process */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/GameEdu/' : '/',
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)/,
            },
            {
              name: 'vendor-realtime-qr',
              test: /node_modules[\\/](socket\.io-client|engine\.io-client|qrcode)/,
            },
          ],
        },
      },
    },
  },
  server: {
    host: true,
  },
  preview: {
    host: true,
  },
});
