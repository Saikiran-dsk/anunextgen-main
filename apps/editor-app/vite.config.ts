import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    federation({
      name: 'editorApp',
      filename: 'remoteEntry.js',
      exposes: {
        './CodeEditor': './src/CodeEditor.tsx'
      },
      shared: {
        'react': {
          singleton: true,
          requiredVersion: '^19.0.0'
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^19.0.0'
        },
        'zustand': {
          singleton: true
        }
      }
    })
  ],
  server: {
    port: 5017,
  },
  build: {
    modulePreload: false,
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
});
