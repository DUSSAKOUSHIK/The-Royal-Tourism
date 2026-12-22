import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  base: process.env.VITE_PREVIEW === '1' ? './' : '/',
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 700, copyPublicDir: !isSsrBuild },
}))
