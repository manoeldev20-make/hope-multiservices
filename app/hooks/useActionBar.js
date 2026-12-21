import { useEffect, useSyncExternalStore } from "react";

/*
  Bouton principal de la barre d'action mobile (MobileActionBar), réglable par la page en cours.
  Par défaut : « Devis » vers le formulaire de la marque de la page.
  Une page peut le remplacer, par exemple la page guide (« Finaliser · 2 dates · 3 lieux »)
  ou une fiche logement (« Réserver · dès 50 000 FCFA »).
*/
let current = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Lu par MobileActionBar : { label, sub, onClick } ou null. */
export function useActionBarMain() {
  return useSyncExternalStore(subscribe, () => current, () => null);
}

/** Appelé par une page : remplace le bouton principal tant que la page est affichée. */
export function useSetActionBarMain(config) {
  const key = config ? `${config.label}|${config.sub ?? ""}` : "";
  useEffect(() => {
    current = config;
    emit();
    return () => {
      current = null;
      emit();
    };
  }, [key]);
}
