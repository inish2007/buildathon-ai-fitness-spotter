import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/buildathon-ai-fitness-spotter/',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
