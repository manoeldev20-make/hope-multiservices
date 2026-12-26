import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "~/lib/api";

/**
 * Lit une adresse du serveur et garde le résultat : { data, error, loading, reload, setData }.
 * path vide : rien n'est lu. params : filtres (relus à chaque changement) ; every : nouvelle lecture toutes les n millisecondes.
 */
export function useResource(path, { params, every } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) });
  const key = JSON.stringify([path, params]);
  const last = useRef(0);

  const reload = useCallback(async () => {
    const [url, query] = JSON.parse(key);
    const turn = (last.current += 1);
    const latest = () => turn === last.current; // une réponse lente ne remplace pas une plus récente
    try {
      const data = await api(url, { params: query ?? {} });
      if (latest()) setState({ data, error: null, loading: false });
    } catch (error) {
      if (latest()) setState((s) => ({ ...s, error, loading: false }));
    }
  }, [key]);

  useEffect(() => {
    if (!path) return;
    setState((s) => ({ ...s, loading: true }));
    reload();
    if (!every) return;
    const timer = setInterval(reload, every);
    return () => clearInterval(timer);
  }, [path, reload, every]);

  const setData = useCallback((data) => setState({ data, error: null, loading: false }), []);
  return { ...state, reload, setData };
}
