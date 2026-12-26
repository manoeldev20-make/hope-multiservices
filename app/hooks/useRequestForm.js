import { useCallback, useState } from "react";

import { submitRequest } from "~/lib/forms";

const IDLE = { status: "idle" }; // idle | sending | done | error

/**
 * Envoi d'un formulaire et état à afficher : status, link (e-mail prêt à partir), reference et message du serveur.
 * submit : fonction d'envoi de lib/forms.js (demande par défaut, candidature, inscription aux offres).
 */
export function useRequestForm(submit = submitRequest) {
  const [state, setState] = useState(IDLE);
  const reset = useCallback(() => setState(IDLE), []);

  const send = async (request) => {
    setState({ status: "sending" });
    const { ok, ...result } = await submit(request);
    setState({ ...result, status: ok ? "done" : "error" });
  };

  return { ...state, sending: state.status === "sending", send, reset };
}
