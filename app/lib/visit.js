/*
  Provenance du visiteur, jointe aux demandes envoyées au serveur (site.apiBaseUrl).
  Gardée en mémoire le temps de la visite : rien n'est déposé sur l'appareil du visiteur.
*/
const UTM = ["source", "medium", "campaign", "content", "term"];

// Instagram avant Facebook : ses liens passent aussi par des adresses « fb… »
const SOURCES = [
  ["instagram", /instagram|^ig$/],
  ["whatsapp", /whatsapp|^wa(\.me)?$/],
  ["facebook", /facebook|^fb$|^meta$|messenger/],
  ["google", /google/],
];

let visit = { source: "direct", utm: {} };

const sourceOf = (text) => SOURCES.find(([, pattern]) => pattern.test(text))?.[0];

/** À appeler une fois, à l'arrivée sur le site (root.jsx). */
export function rememberVisit() {
  const params = new URLSearchParams(window.location.search);
  const utm = Object.fromEntries(
    UTM.map((key) => [key, params.get(`utm_${key}`)?.slice(0, 120)]).filter(([, value]) => value),
  );
  const from = document.referrer ? new URL(document.referrer).hostname : "";

  let source = "direct";
  if (utm.source) source = sourceOf(utm.source.toLowerCase()) ?? "autre";
  else if (params.has("gclid")) source = "google";
  else if (from && from !== window.location.hostname) source = sourceOf(from) ?? "autre";

  visit = { source, utm };
}

export const getVisit = () => visit;
