import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    host: true,
    open: true,
    proxy: {
      '/dailw/api/test-agent': {
        target: 'http://localhost:8119',
        changeOrigin: true,
      },
      '/dailw': {
        target: 'http://localhost:8129',
        changeOrigin: true,
      },
    },
  },
});
