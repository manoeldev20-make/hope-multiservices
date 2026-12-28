/** Adresses de toutes les photos du site : le tableau de bord peut en choisir une pour n'importe quel emplacement. */
export const photoFiles = import.meta.glob("../assets/**/*.{webp,png,jpg,jpeg}", { eager: true, query: "?url", import: "default" });
