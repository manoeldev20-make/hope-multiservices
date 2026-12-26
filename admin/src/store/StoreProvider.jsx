import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "~/components/SessionProvider";
import { useToast } from "~/components/feedback";
import { Resource } from "~/components/ui";
import { createSeed } from "~/data/seed";
import { useAction } from "~/hooks/useAction";
import { api } from "~/lib/api";
import { toDay } from "~/lib/format";
import * as mutations from "./mutations";
import { MODULES } from "./server";

/**
 * Données du tableau de bord : db et act() pour tous les écrans.
 *  - modules reliés (store/server.js) : lus et modifiés sur le serveur ;
 *  - les autres : données de démonstration, gardées dans ce navigateur et remises à zéro chaque jour.
 * La personne connectée et ses droits viennent du serveur (SessionProvider).
 */
const KEY = "hope-admin-demo-v2";
const Store = createContext(null);
export const useStore = () => useContext(Store);

const SERVER_ACTIONS = Object.assign({}, ...MODULES.map((m) => m.actions));
/** Sans le droit de lire une liste du serveur, elle reste vide : jamais de données fictives à sa place. */
const EMPTY = Object.fromEntries(MODULES.flatMap((m) => Object.keys(m.lists)).map((name) => [name, []]));

function run(db, name, payload, user) {
  const draft = structuredClone(db);
  const ctx = {
    user,
    now: Date.now(),
    id: (prefix) => `${prefix}-${(draft.seq += 1)}`,
    log: (action, object, before = "", after = "") =>
      draft.log.unshift({ id: `j-${(draft.seq += 1)}`, at: new Date().toISOString(), by: user.name, action, object, before, after }),
  };
  const result = mutations[name](draft, payload, ctx);
  return { draft, result };
}

const SYSTEM = { name: "Système", role: "administrateur" };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.seededOn === toDay()) return run(saved, "tick", null, SYSTEM).draft;
  } catch {
    /* données illisibles : on repart de la démo */
  }
  return createSeed();
}

/** Listes du serveur que la personne a le droit de lire, relues chaque minute et après chaque action. */
function useServerLists(can) {
  const [state, setState] = useState({ data: null, error: null });
  const reload = useCallback(async () => {
    try {
      const paths = Object.entries(Object.assign({}, ...MODULES.filter((m) => can(m.right)).map((m) => m.lists)));
      const lists = await Promise.all(paths.map(async ([name, path]) => [name, (await api(path)).data]));
      setState({ data: Object.fromEntries(lists), error: null });
    } catch (error) {
      setState((s) => ({ ...s, error }));
    }
  }, [can]);
  useEffect(() => {
    reload();
    const timer = setInterval(reload, 60000);
    return () => clearInterval(timer);
  }, [reload]);
  return { ...state, reload };
}

export function StoreProvider({ children }) {
  const { user, can } = useSession();
  const toast = useToast();
  const send = useAction();
  const server = useServerLists(can);
  const { reload } = server;
  const [demo, setDemo] = useState(load);
  const current = useRef(demo);

  const commit = useCallback((next) => {
    current.current = next;
    setDemo(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      toast("Le navigateur manque de place : les derniers changements seront perdus au rechargement.", "error");
    }
  }, [toast]);

  /** Exécute une action. Renvoie { ok, result, error }, ou une promesse si l'action part au serveur. */
  const act = useCallback((name, payload, success) => {
    if (SERVER_ACTIONS[name]) {
      return send(async () => {
        const result = await SERVER_ACTIONS[name](payload);
        await reload();
        return result;
      }, success);
    }
    try {
      const { draft, result } = run(current.current, name, payload, user);
      commit(draft);
      if (success) toast(success);
      return { ok: true, result };
    } catch (error) {
      // Dans une fenêtre, le formulaire affiche lui-même l'erreur (FormModal)
      if (!document.querySelector("dialog[open] form")) toast(error.message, "error");
      return { ok: false, error: error.message };
    }
  }, [commit, reload, send, toast, user]);

  useEffect(() => {
    const timer = setInterval(() => commit(run(current.current, "tick", null, SYSTEM).draft), 60000);
    return () => clearInterval(timer);
  }, [commit]);

  const db = useMemo(() => ({ ...demo, ...EMPTY, ...server.data }), [demo, server.data]);
  const value = useMemo(() => ({
    db,
    user,
    act,
    can,
    reset: () => { commit(createSeed()); toast("Données de démonstration réinitialisées."); },
  }), [db, user, act, can, commit, toast]);

  if (!server.data) return <Resource {...server} />;
  return <Store value={value}>{children}</Store>;
}
