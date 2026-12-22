import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// В конфиге Vite доступен process из Node, даже если @types/node не установлен.
declare const process: { env: Record<string, string | undefined> };

// На GitHub Pages проект живёт по адресу /remont-os/, локально — в корне.
const base = process.env.GITHUB_ACTIONS ? '/remont-os/' : '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
});
