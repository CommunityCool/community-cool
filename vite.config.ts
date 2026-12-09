import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' = use relative paths, so the same build works on GitHub Pages
// (served from a sub-folder) and inside Capacitor phone apps later.
export default defineConfig({
  plugins: [react()],
  base: './',
})
