// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // frontend dev server
    proxy: {
      // json-server -> /api/**
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''), // strip /api
      },
      // ✅ 新增：解析服务走 /parse，避免浏览器跨域/CORS/混合内容问题
      '/parse': {
        target: 'http://10.20.2.172:8000',
        changeOrigin: true,
        // 不改写路径，后端仍收到 /parse
      },
    },
  },
});
