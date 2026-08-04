import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("primereact") || id.includes("primeicons") || id.includes("primeflex")) {
            return "vendor-prime";
          }
          if (
            id.includes("/react/") ||
            id.includes("/react-dom/") ||
            id.includes("react-router") ||
            id.includes("react-redux") ||
            id.includes("@reduxjs")
          ) {
            return "vendor-react";
          }
          if (id.includes("axios")) {
            return "vendor-axios";
          }
          return "vendor";
        },
      },
    },
  },
  server: {
    port: 3001,
    proxy: {
      "/api": {
        target: "http://localhost:8081",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path,
        configure: (proxy) => {
          // Pendant un restart nodemon, éviter un 500 opaque côté navigateur
          proxy.on("error", (err, _req, res) => {
            console.warn("[vite] proxy API indisponible:", err.message);
            if (res && !res.headersSent && typeof res.writeHead === "function") {
              res.writeHead(503, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  user: null,
                  message: "API temporairement indisponible",
                })
              );
            }
          });
        },
      },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      "/api": {
        target: "http://localhost:8081",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.{test,spec}.{js,jsx}"],
  },
});
