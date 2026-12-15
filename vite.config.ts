import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
  },
  // O servidor de pré-visualização é usado apenas em teste local e em ambientes
  // de execução remota; a publicação na Vercel usa o diretório dist.
  preview: {
    allowedHosts: true,
  },
})
