import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    exclude: ['aria-hidden', '@xyflow/system']
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/react-router-dom/')) {
            return 'vendor';
          }
          if (id.includes('node_modules/reactflow/') || id.includes('node_modules/@xyflow/')) {
            return 'flow';
          }
          if (id.includes('node_modules/@monaco-editor/')) {
            return 'editor';
          }
          if (id.includes('node_modules/framer-motion/')) {
            return 'motion';
          }
        },
      },
    },
  },
})
