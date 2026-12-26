/**
 * Modules déjà reliés au serveur : listes lues à l'ouverture, et actions envoyées au serveur.
 * Tout ce qui n'est pas ici vient encore des données de démonstration (data/seed.js, store/mutations.js).
 * Pour relier un module : ajouter ses listes et ses actions ici ; les écrans ne changent pas.
 */
import { api } from "~/lib/api";

const post = (path, body) => api(path, { method: "POST", body });

export const MODULES = [
  {
    // Recrutement (BE-24, BE-25)
    right: "jobs.edit",
    lists: { jobs: "/jobs", applications: "/applications" },
    actions: {
      jobSave: ({ id, ...body }) => (id ? api(`/jobs/${id}`, { method: "PUT", body }) : post("/jobs", body)),
      applicationSave: (body) => post("/applications", body),
      applicationStatus: ({ id, status }) => api(`/applications/${id}`, { method: "PATCH", body: { status } }),
      applicationComment: ({ id, text }) => post(`/applications/${id}/comments`, { text }),
      applicationRemove: ({ id }) => api(`/applications/${id}`, { method: "DELETE" }),
    },
  },
];

/** Écrans encore remplis de données fictives : l'étiquette « Données de démonstration » s'y affiche. */
export const DEMO_SCREENS = ["/reservations", "/planning", "/paiements", "/remboursements", "/clients", "/abonnements", "/logements", "/vehicules", "/tarifs", "/partenaires", "/contenus"];
