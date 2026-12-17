import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Abracore/' : '/',
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('/node_modules/gsap/') ||
            id.includes('/node_modules/lenis/') ||
            id.includes('/node_modules/motion/') ||
            id.includes('\\node_modules\\gsap\\') ||
            id.includes('\\node_modules\\lenis\\') ||
            id.includes('\\node_modules\\motion\\')
          ) {
            return 'motion';
          }
        },
      },
    },
  },
});
