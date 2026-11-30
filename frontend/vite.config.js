import fs from 'node:fs'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// Route POST /api/gemini-key : le composant ApiKeyGemini envoie la clé saisie,
// on l'écrit dans le fichier .env (Vite redémarre et recharge la page)
const enregistrerCle = {
  name: 'enregistrer-cle-gemini',
  configureServer(server) {
    server.middlewares.use('/api/gemini-key', (req, res) => {
      let body = ''
      req.on('data', (morceau) => (body += morceau))
      req.on('end', () => {
        fs.writeFileSync('.env', `GEMINI_API_KEY=${JSON.parse(body).cle.trim()}\n`)
        res.end('ok')
      })
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    enregistrerCle,
  ],
  // les variables GEMINI_... du .env sont lisibles avec import.meta.env
  envPrefix: ['VITE_', 'GEMINI_'],
})