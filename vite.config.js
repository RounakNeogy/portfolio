import { defineConfig } from 'vite'

// three.js gets its own file so a change of wording does not make visitors download it again
export default defineConfig({
  build: { target: 'es2022', chunkSizeWarningLimit: 800, rolldownOptions: { input: { main: 'index.html', slop: 'slop/index.html' }, output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three/ }] } } } },
})
