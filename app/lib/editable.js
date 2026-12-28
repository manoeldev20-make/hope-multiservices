/*
  Contenu modifiable depuis le tableau de bord (écrans « Contenus », « Logements », « Véhicules », « Tarifs »…).

  Les textes, photos et listes du site restent écrits dans app/content, app/config et app/i18n : ce sont
  les valeurs de départ. Le serveur n'enregistre que ce que l'équipe change, sous la forme
      « source:chemin » → valeur      ex. « care-clean:fr.hero.title » → « Votre maison, impeccable »
  Si le serveur ne répond pas, le site s'affiche donc en entier avec les valeurs de départ.

  Deux moments :
   1. à la construction du site, vite.config.js lit le contenu publié (__CONTENT__) : il est dans les pages pré-rendues ;
   2. à l'ouverture du site, refreshContent() relit le contenu : une modification se voit sans remettre le site en ligne.

  Photos : « site:nom-du-fichier » (photo d'origine) ou « media/nom.webp » (photo envoyée),
  suivies au besoin du point à garder visible, en % : « media/nom.webp#50,30 ».
*/
/* global __CONTENT__ */
import { useSyncExternalStore } from "react";

import { photoFiles } from "~/lib/photoFiles";

const API = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const EMPTY = { version: "", values: {} };

let current = (typeof __CONTENT__ !== "undefined" && __CONTENT__) || EMPTY;
const sources = new Map(); // nom → { target, initial : valeurs de départ des chemins modifiés }
const baseName = (path) => path.slice(path.lastIndexOf("/") + 1, path.lastIndexOf("."));
const photos = new Map(Object.entries(photoFiles).map(([path, url]) => [baseName(path), url])); // nom de fichier → adresse dans le site construit
const listeners = new Set();

/* ---------- Photos ---------- */

/** /assets/care-hero-D0aYc6lH.webp → care-hero (Vite ajoute 8 caractères au nom des fichiers construits). */
export function photoName(url) {
  const name = baseName(url.split(/[?#]/)[0]);
  return import.meta.env.DEV ? name : name.slice(0, -9);
}

const PHOTO = /^(?:site:([\w-]+)|media\/[\w.-]+)(#\d+,\d+)?$/;

/** Élément absent du site : masqué par l'équipe, ou question sans traduction dans cette langue. */
const isHidden = (item) => item?.off === true || item?.q === null || item?.a === null;

/** Valeur enregistrée → valeur utilisable par les pages : les photos deviennent des adresses. */
function resolve(value) {
  if (Array.isArray(value)) return value.filter((item) => !isHidden(item)).map(resolve);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v)]));
  const photo = typeof value === "string" && value.match(PHOTO);
  if (!photo) return value;
  const [, name, focus = ""] = photo;
  if (!name) return `${API}/${value}`;
  return photos.has(name) ? photos.get(name) + focus : null;
}

/** Point à garder visible quand la photo est recadrée : « …#50,30 » → « 50% 30% ». */
export function photoFocus(url) {
  const [, x, y] = url?.match(/#(\d+),(\d+)$/) ?? [];
  return x ? `${x}% ${y}%` : undefined;
}

/** Photo choisie par l'équipe à la place d'une photo de la page (components/ui/Img.jsx), ou undefined. */
export function pagePhoto(page, name) {
  const value = current.values[`photo:${page}:${name}`];
  return value ? resolve(value) : undefined;
}

/* ---------- Textes et listes ---------- */

const read = (target, path) => path.split(".").reduce((o, key) => o?.[key], target);

function write(target, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  const parent = keys.length ? read(target, keys.join(".")) : target;
  // Une liste garde son identité : les fichiers qui l'importent voient les nouveaux éléments
  if (Array.isArray(parent[last]) && Array.isArray(value)) parent[last].splice(0, parent[last].length, ...value);
  else parent[last] = value;
}

function apply(name, { target, initial }) {
  for (const [path, value] of initial) write(target, path, value);
  initial.clear();
  for (const [key, value] of Object.entries(current.values)) {
    if (!key.startsWith(`${name}:`)) continue;
    const path = key.slice(name.length + 1);
    const before = read(target, path);
    if (before === undefined) continue; // texte retiré du site depuis
    initial.set(path, Array.isArray(before) ? [...before] : before);
    write(target, path, resolve(value));
  }
}

/** Rend un contenu modifiable sous ce nom. Renvoie le même objet : export const x = editable("x", { fr, en }). */
export function editable(name, target) {
  const source = { target, initial: new Map() };
  sources.set(name, source);
  apply(name, source);
  return target;
}

/** Liste publiée, éléments masqués compris (aperçu d'une fenêtre désactivée), ou undefined. */
export const publishedList = (key) => current.values[key]?.map(resolve);

/* ---------- Mise à jour ---------- */

export function setContent(next) {
  current = next ?? EMPTY;
  for (const [name, source] of sources) apply(name, source);
  listeners.forEach((listener) => listener());
}

let ready = !API;
/** Vrai quand le contenu publié a été relu (ou n'a pas pu l'être) : une page absente est alors vraiment absente. */
export const useContentReady = () => useSyncExternalStore(onContentChange, () => ready, () => ready);

/** Relit le contenu publié. Sans serveur ou en cas de panne : rien ne change. */
export async function refreshContent() {
  if (!API) return;
  try {
    const response = await fetch(`${API}/content`, { headers: { Accept: "application/json" } });
    const next = response.ok && (await response.json());
    if (next && next.version !== current.version) setContent(next);
  } catch {
    /* serveur injoignable : le site garde le contenu qu'il a déjà */
  }
  if (!ready) {
    ready = true;
    listeners.forEach((listener) => listener());
  }
}

/** À appeler quand le contenu change (ex. avertir i18next). */
export function onContentChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const version = () => current.version;
/** Version du contenu affiché : le composant se met à jour quand elle change. Déjà lu par useLocale. */
export const useContentVersion = () => useSyncExternalStore(onContentChange, version, version);
