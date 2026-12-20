import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
// lucide-react is left to Vite's normal pre-bundling: excluding it made the dev
// server load every icon as its own file, and ad blockers block icons/fingerprint.js,
// which left the page blank.
export default defineConfig({
  plugins: [react()],
});
