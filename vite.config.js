import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // le dossier dist fonctionne à la racine comme dans un sous-dossier
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
})
