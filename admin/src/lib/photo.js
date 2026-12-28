/**
 * Photos du site. Valeur d'un champ photo : « site:nom » (photo d'origine) ou « media/nom.webp » (envoyée par l'équipe),
 * suivie au besoin du point à garder visible, en % : « media/nom.webp#50,30 ».
 */
import { api } from "./api";

const MAX = 2000; // plus grand côté, en pixels
const MAX_BYTES = 5 * 1024 * 1024; // limite du serveur

export const isUploaded = (value) => Boolean(value?.startsWith("media/"));
export const photoFile = (value) => value?.split("#")[0] ?? "";

/** Adresse de l'image à afficher ici : miniature du site (public/apercus) ou photo envoyée. */
export function photoUrl(value) {
  const file = photoFile(value);
  if (!file) return null;
  return isUploaded(file) ? `/v1/${file}` : `/apercus/${file.slice("site:".length)}.webp`;
}

export function photoFocus(value) {
  const [, x, y] = value?.match(/#(\d+),(\d+)$/) ?? [];
  return x ? { x: Number(x), y: Number(y) } : { x: 50, y: 50 };
}
export const withFocus = (value, { x, y }) => `${photoFile(value)}#${Math.round(x)},${Math.round(y)}`;

export const samePhoto = (a, b) => Boolean(a && b) && photoFile(a) === photoFile(b);

const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/** Réduit la photo à 2 000 px et l'enregistre en WebP (Safari : JPEG, ou PNG si l'original en est un). */
async function shrink(file) {
  let image;
  try {
    image = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Ce fichier n'est pas une photo lisible. Choisissez un fichier JPG, PNG ou WebP.");
  }
  const scale = Math.min(1, MAX / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  let blob = await toBlob(canvas, "image/webp", 0.84);
  if (blob?.type !== "image/webp") blob = file.type === "image/png" ? await toBlob(canvas, "image/png") : await toBlob(canvas, "image/jpeg", 0.86);
  if (!blob || blob.size > MAX_BYTES) throw new Error("Cette photo est trop lourde. Choisissez-en une autre.");
  return blob;
}

/** Envoie une photo et renvoie { photo, name, width, height }. */
export async function uploadPhoto(file) {
  const blob = await shrink(file);
  const extension = { "image/webp": "webp", "image/png": "png", "image/jpeg": "jpg" }[blob.type];
  const body = new FormData();
  body.append("file", blob, `${file.name.replace(/\.[^.]*$/, "")}.${extension}`);
  return (await api("/media", { method: "POST", body })).data;
}
