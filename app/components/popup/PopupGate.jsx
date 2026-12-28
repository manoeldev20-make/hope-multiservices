import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router";

import { useContentReady } from "~/lib/editable";
import { popupFor, popupPreview, remember } from "~/lib/popup";

const EventPopup = lazy(() => import("./EventPopup"));

/** Le visiteur écrit, ou une autre fenêtre est ouverte : la fenêtre attend. */
const busy = () => Boolean(document.querySelector("dialog[open]")) || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);

/** Ouvre la fenêtre prévue pour la page (tableau de bord, écran « Pop-up »), une fois le contenu publié relu. */
export function PopupGate() {
  const { pathname, search } = useLocation();
  const ready = useContentReady();
  const [popup, setPopup] = useState(null);
  const preview = new URLSearchParams(search).get("popup");

  useEffect(() => {
    if (!ready) return;
    const next = preview ? popupPreview(preview) : popupFor(pathname);
    if (!next) return;
    let timer;
    const open = () => {
      if (busy()) {
        timer = setTimeout(open, 4000);
        return;
      }
      if (!preview) remember(next);
      setPopup(next);
    };
    timer = setTimeout(open, preview ? 0 : (next.delay ?? 0) * 1000);
    return () => clearTimeout(timer);
  }, [ready, pathname, preview]);

  if (!popup) return null;
  return (
    <Suspense fallback={null}>
      <EventPopup popup={popup} onClose={() => setPopup(null)} />
    </Suspense>
  );
}
