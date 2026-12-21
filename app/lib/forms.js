import { site } from "~/config/site";
import { whatsappUrl } from "~/lib/links";

const GREETING = {
  fr: "Bonjour Hope Multiservices, ",
  en: "Hello Hope Multiservices, ",
};

/** Formule d'appel des messages WhatsApp, selon la langue. */
export const greeting = (locale = "fr") => GREETING[locale] ?? GREETING.fr;

/**
 * Transmet une demande (devis, réservation, candidature…). Repris de la version v3.
 *  - site.apiBaseUrl renseignée : POST JSON sur /demandes, { kind, locale, fields } ;
 *  - sinon : ouvre WhatsApp avec un message récapitulatif (champs vides ignorés).
 * Renvoie { ok, channel, link? }.
 *
 * kind   : identifiant du formulaire (ex. "care-clean", "conciergerie-logement")
 * title  : objet de la demande, après la formule d'appel (ex. "je souhaite un devis")
 * fields : liste [libellé, valeur] dans l'ordre d'affichage
 */
export async function submitRequest({ kind, title, fields, locale = "fr" }) {
  const clean = fields.filter(
    ([, value]) => value !== undefined && value !== null && String(value).trim() !== "",
  );

  if (site.apiBaseUrl) {
    try {
      const response = await fetch(`${site.apiBaseUrl.replace(/\/$/, "")}/demandes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, locale, fields: Object.fromEntries(clean) }),
      });
      if (!response.ok) throw new Error(String(response.status));
      return { ok: true, channel: "api" };
    } catch {
      return { ok: false, channel: "api" };
    }
  }

  const lines = [
    `${greeting(locale)}${title}.`,
    "",
    ...clean.map(([label, value]) => `• ${label} : ${value}`),
  ];
  const link = whatsappUrl(site.contact.whatsapp, lines.join("\n"));
  window.open(link, "_blank", "noopener");
  return { ok: true, channel: "whatsapp", link };
}

/** Un numéro est accepté entre 8 et 15 chiffres (avec ou sans +229, espaces ou points). */
export function isValidPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

/** "2027-01-02" → "02/01/2027". */
export function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Date du jour au format des champs date (AAAA-MM-JJ). */
export function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
