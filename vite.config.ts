import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'zustand'],
          'vendor-gis': ['leaflet', 'esri-leaflet', 'shpjs', '@tmcw/togeojson'],
          'vendor-export': ['jspdf', 'html2canvas'],
        },
      },
    },
  },
});
