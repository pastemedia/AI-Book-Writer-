import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://127.0.0.1:3000', '/mcp': 'http://127.0.0.1:3000' },
  },
  build: {
    rolldownOptions: {
      input: { workspace: resolve('index.html'), welcome: resolve('welcome.html') },
      output: {
        codeSplitting: {
          groups: [
            { name: 'language-parsers', test: /node_modules\/@lezer\// },
            {
              name: 'manuscript-editor',
              test: /node_modules\/(?:@tiptap|prosemirror-)/,
            },
            {
              name: 'react',
              test: /node_modules\/(?:react|react-dom|scheduler)\//,
            },
          ],
        },
      },
    },
  },
})
