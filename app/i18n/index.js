import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import commonFr from "./locales/fr/common.json";
import commonEn from "./locales/en/common.json";

/**
 * Français par défaut (URL sans préfixe), anglais sous /en (TDR §6.2).
 * Une page = un fichier JSON par langue (namespace), ajouté au fil des pages.
 *
 * Une instance i18next par langue, créée une fois : le pré-rendu peut générer
 * les pages FR et EN sans qu'une langue « déteigne » sur l'autre.
 */
export const locales = ["fr", "en"];
export const defaultLocale = "fr";

const resources = {
  fr: { common: commonFr },
  en: { common: commonEn },
};

export const i18nInstances = Object.fromEntries(
  locales.map((lng) => {
    const instance = i18next.createInstance();
    instance.use(initReactI18next).init({
      resources,
      lng,
      fallbackLng: defaultLocale,
      defaultNS: "common",
      initAsync: false, // ressources incluses au build : initialisation synchrone
      interpolation: { escapeValue: false }, // React échappe déjà
    });
    return [lng, instance];
  }),
);
