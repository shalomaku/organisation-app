import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
  plugins: [
    // Doit précéder react() : sinon la génération des routes et le code splitting échouent sans erreur.
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    // Données du sélecteur d'emoji servies par le site (EmojiPicker.tsx), sans CDN tiers.
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/emojibase-data/fr/{data,messages}.json',
          dest: 'emojibase-data/fr',
          rename: { stripBase: true },
        },
      ],
    }),
  ],
  resolve: { tsconfigPaths: true },
})
