import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  // Tailwind runs through its Vite plugin, so never search parent folders for a PostCSS config.
  css: { postcss: { plugins: [] } },
})
