import { fileURLToPath, URL } from "node:url";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

import { publishedContent } from "./published-content.js";

// Date de construction, identique pour le pré-rendu et le navigateur (page Tourisme : événement à la une)
process.env.HOPE_BUILD_TIME ??= String(Date.now());

export default defineConfig(async ({ command, mode }) => {
  const content = command === "build" ? await publishedContent(mode) : null;
  return {
    plugins: [tailwindcss(), reactRouter()],
    define: {
      __BUILD_TIME__: JSON.stringify(process.env.HOPE_BUILD_TIME),
      __CONTENT__: JSON.stringify(content),
    },
    // admin/ et backend/ (Laravel) sont des projets à part : inutile de surveiller leurs fichiers
    server: { watch: { ignored: ["**/admin/**", "**/backend/**"] } },
    resolve: {
      alias: {
        "~": fileURLToPath(new URL("./app", import.meta.url)),
      },
    },
  };
});
