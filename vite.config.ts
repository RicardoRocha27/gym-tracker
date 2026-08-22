import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Bind to the LAN so a phone can reach the dev server without passing --host every time.
  // The origin the phone uses must also be in Supabase's redirect allowlist, or sign-in
  // falls back to the dashboard's Site URL.
  server: { host: true },
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
})
