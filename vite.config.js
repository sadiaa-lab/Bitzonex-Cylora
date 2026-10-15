import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // scripts/build.mjs compiles the prerender entry into .ssr-dist/ and
      // deletes it again when it is done. Without this the dev server's
      // watcher races that create/delete and dies on whatever file it
      // happened to be adding, so running a build next to `npm run dev`
      // killed the dev server.
      ignored: ['**/.ssr-dist/**', '**/dist/**'],
    },
  },
})
