/* global process */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/GameEdu/' : '/',
  plugins: [react()],
  server: {
    host: true,
  },
  preview: {
    host: true,
  },
})
