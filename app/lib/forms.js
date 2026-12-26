import { site } from "~/config/site";
import { getVisit } from "~/lib/visit";

const GREETING = {
  fr: "Bonjour Hope Multiservices, ",
  en: "Hello Hope Multiservices, ",
};

/** Formule d'appel des messages (WhatsApp, e-mail), selon la langue. */
export const greeting = (locale = "fr") => GREETING[locale] ?? GREETING.fr;

/** Coordonnées : envoyées à part des réponses, dans leurs propres colonnes. */
const CONTACT_KEYS = ["name", "phone", "email", "company"];

/** E-mail prêt à partir vers la boîte de l'entreprise : objet et réponses déjà écrits. */
function mailLink(title, fields, locale) {
  const subject = title.charAt(0).toUpperCase() + title.slice(1);
  const lines = [`${greeting(locale)}${title}.`, "", ...fields.map(([, label, value]) => `${label} : ${value}`)];
  return `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
}

const isFilled = ([, , value]) => String(value ?? "").trim() !== "";

/**
 * Envoie un formulaire au serveur, qui l'enregistre et l'adresse à la boîte mail de l'entreprise.
 * Sans serveur (site.apiBaseUrl vide) : ouvre la messagerie du visiteur avec le même e-mail prêt à partir.
 * Renvoie { ok, link, message?, data? }. link : cet e-mail, utile si l'envoi échoue.
 */
async function send(path, { body, link }) {
  if (!site.apiBaseUrl) {
    window.location.href = link;
    return { ok: true, link };
  }
  const isFile = body instanceof FormData;
  try {
    const response = await fetch(`${site.apiBaseUrl}${path}`, {
      method: "POST",
      headers: { Accept: "application/json", ...(!isFile && { "Content-Type": "application/json" }) },
      signal: AbortSignal.timeout?.(isFile ? 60000 : 20000), // un CV peut être long à envoyer
      body: isFile ? body : JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) return { ok: false, link, message: response.status < 500 ? data.message : undefined };
    return { ok: true, data };
  } catch {
    return { ok: false, link };
  }
}

/**
 * Demande (devis, réservation, contact…). Renvoie { ok, link?, reference?, message? }.
 *
 * type    : formulaire, valeurs de backend/app/Enums/RequestType.php
 * brand   : marque choisie par le visiteur (Contact) ; ailleurs le serveur la déduit du type
 * title   : objet de la demande, après la formule d'appel (ex. "je souhaite un devis")
 * fields  : liste [clé, libellé, valeur] dans l'ordre d'affichage ; les champs vides sont ignorés
 * details : même format, pour le serveur seulement (déjà dit dans title)
 * form    : élément <form>, pour lire le piège à robots (<Trap />)
 */
export async function submitRequest({ type, brand, title, fields, details = [], locale = "fr", form }) {
  const clean = fields.filter(isFilled);
  const value = (key) => clean.find(([k]) => k === key)?.[2];
  const answers = [...details, ...clean].filter((field) => isFilled(field) && !CONTACT_KEYS.includes(field[0]));
  const link = mailLink(title, clean, locale);

  const result = await send("/requests", {
    link,
    body: {
      type,
      brand,
      locale,
      contact: Object.fromEntries(CONTACT_KEYS.map((key) => [key, value(key)])),
      answers: answers.map(([key, label, v]) => ({ key, label, value: String(v) })),
      page: window.location.pathname,
      ...getVisit(),
      consent: true, // case obligatoire de chaque formulaire
      website: form?.elements.website?.value ?? "",
    },
  });
  if (!result.ok || !result.data) return result;
  // Pas de référence : rien n'a été enregistré, le visiteur garde l'e-mail prêt à partir
  return result.data.reference ? { ok: true, reference: result.data.reference } : { ok: false, link };
}

/** Candidature, avec ou sans CV. values : champs de backend/app/Http/Requests/StoreApplication.php. */
export async function submitApplication({ values, cv, title, fields, locale = "fr", form }) {
  const body = new FormData();
  const { utm = {}, ...visit } = getVisit();
  const entries = { ...values, ...visit, locale, page: window.location.pathname, consent: "1", website: form?.elements.website?.value };
  for (const [key, value] of Object.entries(entries)) if (value) body.append(key, value);
  for (const [key, value] of Object.entries(utm ?? {})) if (value) body.append(`utm[${key}]`, value);
  if (cv) body.append("cv", cv);
  return send("/applications", { body, link: mailLink(title, fields.filter(isFilled), locale) });
}

/** Inscription aux offres et nouveautés (page « À propos »). */
export function submitNewsletter({ name, email, title, fields, locale = "fr", form }) {
  const body = { name, email, locale, website: form?.elements.website?.value ?? "" };
  return send("/newsletter", { body, link: mailLink(title, fields, locale) });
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
