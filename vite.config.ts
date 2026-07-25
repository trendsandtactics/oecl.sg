import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8097,
    proxy: {
      "/api": "http://localhost:3008",
      "/storage": "http://localhost:3008",
    },
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  css: {
    // Explicit config path so tailwind resolves correctly even when Vite is
    // launched with this project as an argument from another cwd.
    postcss: {
      plugins: [
        tailwindcss(path.resolve(__dirname, "tailwind.config.ts")),
        autoprefixer(),
      ],
    },
  },
}));
