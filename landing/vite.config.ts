import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset paths, so the built site works from any host or sub path (GitHub Pages, Vercel, a folder).
  base: "./",
  plugins: [tailwindcss()],
  build: {
    rollupOptions: { input: { main: resolve(__dirname, "index.html"), notFound: resolve(__dirname, "404.html") } },
  },
});
