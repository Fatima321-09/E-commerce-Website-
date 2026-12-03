import { defineConfig, loadEnv } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  build: {
    commonjsOptions: {
      include: [/node_modules/, /denim-hub-server\/utils\/order(?:Pricing|Rules)\.js$/],
    },
  },
  server: {
    proxy: {
      "/api": loadEnv(mode, process.cwd(), "").API_PROXY_TARGET || "http://127.0.0.1:5000",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
