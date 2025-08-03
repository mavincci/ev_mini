import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/auth': {
        target: 'https://api.ev.lemattech.com',
        changeOrigin: true,
        secure: false, // Set to true if you're using a valid SSL certificate
        rewrite: (path) => path.replace(/^\/auth/, '/auth'), // Optional: only if paths are rewritten
      },
    },
  },
});
