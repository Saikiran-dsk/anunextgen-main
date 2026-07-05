import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import federation from '@originjs/vite-plugin-federation';
import path from 'path';

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    federation({
      name: 'shell',
      remotes: {
        // vaultApp: 'http://localhost:5001/assets/remoteEntry.js',
        notesApp: 'http://localhost:5006/assets/remoteEntry.js',
        plannerApp: 'http://localhost:5004/assets/remoteEntry.js',
        driveApp: 'http://localhost:5008/assets/remoteEntry.js',
        docsApp: 'http://localhost:5009/assets/remoteEntry.js',
        sheetsApp: 'http://localhost:5010/assets/remoteEntry.js',
        slidesApp: 'http://localhost:5011/assets/remoteEntry.js',
        formsApp: 'http://localhost:5012/assets/remoteEntry.js',
        signApp: 'http://localhost:5013/assets/remoteEntry.js',
        chatApp: 'http://localhost:5014/assets/remoteEntry.js',
        adminApp: 'http://localhost:5015/assets/remoteEntry.js',
        mailApp: 'http://localhost:5016/assets/remoteEntry.js',
        meetApp: 'http://localhost:5003/assets/remoteEntry.js',
        gitApp: 'http://localhost:5002/assets/remoteEntry.js',
        anuapistudio: 'http://localhost:5019/assets/remoteEntry.js',
        marketingApp: 'http://localhost:3000/assets/remoteEntry.js',
        adminConsoleApp: 'http://localhost:3001/assets/remoteEntry.js',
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
        'react-router-dom': {
          singleton: true
        },
        'yjs': {
          singleton: true
        },
        'lucide-react': {
          singleton: true
        }
      }
    })
  ],
  resolve: {
    alias: {
      '@anu/ui': path.resolve(__dirname, './src/components/ui.tsx'),
    },
  },
  server: {
    port: 5000,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8888',
        changeOrigin: true,
        secure: false
      },
      '/ws': {
        target: 'http://localhost:8888',
        ws: true,
        changeOrigin: true
      }
    }
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
});
