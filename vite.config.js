import { defineConfig, loadEnv, normalizePath } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

const sharedOrderModules = new Set(
  ["orderRules.js", "orderPricing.js"].map((file) =>
    normalizePath(path.resolve(__dirname, "denim-hub-server/utils", file)),
  ),
);

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "shared-order-commonjs",
      enforce: "pre",
      transform(code, id) {
        if (sharedOrderModules.has(id)) {
          return `const module = { exports: {} };\n${code}\nexport default module.exports;`;
        }
      },
    },
  ],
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
