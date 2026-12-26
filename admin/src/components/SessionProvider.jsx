import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, EXPIRED } from "~/lib/api";

/**
 * Personne connectée et étape de connexion, données par le serveur : login, setup, code ou done.
 * can("requests.edit") sert à l'affichage ; le serveur vérifie les droits à chaque appel.
 */
const Session = createContext(null);
export const useSession = () => useContext(Session);

export function SessionProvider({ children }) {
  const [session, setSession] = useState({ step: "loading" });

  const refresh = useCallback(
    () => api("/auth/session").then(setSession, (error) => setSession({ step: "down", notice: error.message })),
    [],
  );
  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    const expired = () => setSession({ step: "login", notice: "Votre session a expiré. Reconnectez-vous." });
    window.addEventListener(EXPIRED, expired);
    return () => window.removeEventListener(EXPIRED, expired);
  }, []);

  const rights = session.user?.rights;
  const can = useCallback((right) => right === "home" || Boolean(rights?.includes(right)), [rights]);

  const value = useMemo(() => ({
    ...session,
    setSession,
    refresh,
    can,
    logout: () => api("/auth/logout", { method: "POST" }).then(setSession, refresh),
  }), [session, refresh, can]);

  return <Session value={value}>{children}</Session>;
}
