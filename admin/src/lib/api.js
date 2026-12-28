/** Appels au serveur (backend/), sous la même adresse que le tableau de bord : /v1/admin. */

/** Erreur lisible : message à afficher, fields = messages par champ. */
export class ApiError extends Error {
  constructor(status, { code, message, fields } = {}) {
    super(message || "Le serveur ne répond pas. Vérifiez votre connexion et réessayez.");
    this.status = status;
    this.code = code;
    this.fields = fields ?? {};
  }
}

/** Émis quand la session a expiré : SessionProvider ramène à la page de connexion. */
export const EXPIRED = "hope:session-expiree";

const cookie = (name) => decodeURIComponent(document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1] ?? "");

/** api("/requests", { params }) ; api("/requests/3", { method: "PATCH", body: { status } }) ; body peut être un FormData (fichier). */
export async function api(path, { method = "GET", body, params = {} } = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null));
  const url = `/v1/admin${path}${query.size ? `?${query}` : ""}`;
  const file = body instanceof FormData;
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: { Accept: "application/json", "X-XSRF-TOKEN": cookie("XSRF-TOKEN"), ...(body && !file && { "Content-Type": "application/json" }) },
      body: file ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0);
  }
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;
  if (response.status === 401) window.dispatchEvent(new Event(EXPIRED));
  throw new ApiError(response.status, data);
}
