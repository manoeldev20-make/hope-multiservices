import { useMemo } from "react";
import { useStore } from "~/store/StoreProvider";

/**
 * Ce que la personne connectée doit traiter, selon son rôle. Une liste vide si elle n'a pas le droit.
 * Les demandes nouvelles viennent du serveur (adresse /dashboard, lue dans Layout).
 */
export function useTodo() {
  const { db, user, can } = useStore();
  return useMemo(() => {
    const role = user.role;
    const refundStatus = role === "administrateur" ? ["a_valider", "a_executer"] : can("refunds.validate") ? ["a_valider"] : can("refunds.execute") ? ["a_executer"] : [];
    return {
      bookings: can("bookings.edit") ? db.bookings.filter((b) => b.status === "a_confirmer").sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : [],
      payments: can("payments.edit") ? db.payments.filter((p) => p.status === "a_verifier") : [],
      refunds: db.refunds.filter((r) => refundStatus.includes(r.status)),
      applications: can("jobs.edit") ? db.applications.filter((a) => a.status === "nouvelle") : [],
    };
  }, [db, user, can]);
}
