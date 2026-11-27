import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'https' ? [react(), basicSsl()] : [react()],
  server: {
    host: true,
  },
  preview: {
    host: true,
  },
}))
