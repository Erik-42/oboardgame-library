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

          // Ne pas découper l'écosystème React : un split trop agressif
          // casse prop-types (Cannot set properties of undefined 'Children').
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/") ||
            id.includes("node_modules/prop-types/") ||
            id.includes("node_modules/react-is/") ||
            id.includes("node_modules/use-sync-external-store/") ||
            id.includes("react-router") ||
            id.includes("react-redux") ||
            id.includes("@reduxjs")
          ) {
            return "vendor-react";
          }

          if (
            id.includes("primereact") ||
            id.includes("primeicons") ||
            id.includes("primeflex")
          ) {
            return "vendor-prime";
          }

          if (id.includes("axios")) {
            return "vendor-axios";
          }

          return undefined;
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
