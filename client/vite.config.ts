import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiTarget = 'http://localhost:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': apiTarget,
      '/examplesAudio': apiTarget,
      '/examplesImages': apiTarget,
      '/guitar': apiTarget,
      '/guitar_chord': apiTarget,
      '/guitar_s': apiTarget,
      '/images': apiTarget,
      '/piano': apiTarget,
      '/piano_chord': apiTarget,
      '/piano_s': apiTarget,
      '/scales': apiTarget,
      '/ukulele_chord': apiTarget,
    },
  },
});
