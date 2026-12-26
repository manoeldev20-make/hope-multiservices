import { useCallback } from "react";
import { useToast } from "~/components/feedback";

/**
 * Lance une action et affiche le résultat. Renvoie { ok, data } ou { ok: false, error }.
 * success : message, ou fonction qui le compose à partir de la réponse.
 */
export function useAction() {
  const toast = useToast();
  return useCallback(async (run, success) => {
    try {
      const data = await run();
      if (success) toast(typeof success === "function" ? success(data) : success);
      return { ok: true, data };
    } catch (error) {
      // Dans une fenêtre, le formulaire affiche lui-même l'erreur (FormModal)
      if (!document.querySelector("dialog[open] form")) toast(error.message, "error");
      return { ok: false, error: error.message };
    }
  }, [toast]);
}
