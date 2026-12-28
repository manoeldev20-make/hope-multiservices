import { useState } from "react";

/** Texte de comparaison : l'ordre des propriétés, les champs vides et les cases décochées ne comptent pas. */
function canon(value) {
  if (Array.isArray(value)) return `[${value.map(canon).join()}]`;
  if (value && typeof value === "object") {
    const parts = Object.keys(value).sort().map((key) => [key, canon(value[key])]).filter(([, v]) => v !== "" && v !== "{}" && v !== "[]");
    return `{${parts.map((p) => p.join(":")).join()}}`;
  }
  return value === null || value === undefined || value === "" || value === false || Number.isNaN(value) ? "" : JSON.stringify(value);
}
export const same = (a, b) => canon(a) === canon(b);

const DRAFTS = new Map();
export const hasDraft = (key) => DRAFTS.has(key);

/**
 * Modifications en cours. Elles restent quand on change d'écran, tant que l'onglet est ouvert ;
 * le navigateur prévient avant de fermer l'onglet s'il en reste.
 */
export function useDraft(key, initial) {
  const [draft, setDraft] = useState(() => DRAFTS.get(key) ?? initial);
  const update = (next) => {
    DRAFTS.set(key, next);
    setDraft(next);
  };
  const clear = (next = initial) => {
    DRAFTS.delete(key);
    setDraft(next);
  };
  return [draft, update, clear];
}

window.addEventListener("beforeunload", (e) => {
  if (DRAFTS.size) e.preventDefault();
});
