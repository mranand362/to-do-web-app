// vite.config.js
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  
  return {
    plugins: [
      react({
        fastRefresh: true,
      }),
      tailwindcss(),
    ],
    
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom"],
            animations: ["framer-motion"],
            icons: ["lucide-react"],
          },
        },
      },
      target: "es2020",
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: mode === "production",
          drop_debugger: mode === "production",
        },
      },
      sourcemap: mode === "development",
      chunkSizeWarningLimit: 1000,
    },
    
    server: {
      port: 3000,
      open: true,
      hmr: {
        overlay: true,
      },
    },
    
    optimizeDeps: {
      include: ["react", "react-dom", "framer-motion", "lucide-react"],
    },
  };
});