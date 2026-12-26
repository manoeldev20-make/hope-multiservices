import { fileURLToPath, URL } from "node:url";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Date de construction, identique pour le pré-rendu et le navigateur (page Tourisme : événement à la une)
process.env.HOPE_BUILD_TIME ??= String(Date.now());

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  define: {
    __BUILD_TIME__: JSON.stringify(process.env.HOPE_BUILD_TIME),
  },
  // admin/ et backend/ (Laravel) sont des projets à part : inutile de surveiller leurs fichiers
  server: { watch: { ignored: ["**/admin/**", "**/backend/**"] } },
  resolve: {
    alias: {
      "~": fileURLToPath(new URL("./app", import.meta.url)),
    },
  },
});
