import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: {
    // public/ only belongs in the client output
    copyPublicDir: !isSsrBuild,
    // Prerendered pages link one stylesheet, so lazy lessons are styled before JS runs
    cssCodeSplit: false,
  },
  ssr: {
    // CommonJS-only entry points that Node cannot import by name
    noExternal: ['react-helmet-async'],
  },
}))
