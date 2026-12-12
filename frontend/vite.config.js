import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Reenvía las peticiones /api al backend
const proxy = {
  '/api': {
    target: 'http://localhost:3005',
    changeOrigin: true,
  },
  '/health': {
    target: 'http://localhost:3005',
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy,
  },
  // Modo servidor (scripts/windows): sirve el sistema compilado a toda la red.
  preview: {
    port: 5174,
    host: true,
    allowedHosts: true,
    proxy,
  },
});
