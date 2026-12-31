import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The backend only accepts requests from this address (CLIENT_URL), so stop
  // with an error if the port is taken instead of quietly using another one.
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
})
