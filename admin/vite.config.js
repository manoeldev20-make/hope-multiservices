import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5180,
    strictPort: true,
    // Le serveur Laravel répond sous la même adresse que le tableau de bord : le cookie de connexion reste privé
    proxy: { "/v1": "http://127.0.0.1:8000" },
  },
  resolve: { alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) } },
});
