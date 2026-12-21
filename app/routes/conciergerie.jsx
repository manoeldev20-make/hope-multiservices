import ConciergeriePage from "~/components/pages/ConciergeriePage";
import { conciergerie } from "~/content/conciergerie";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(conciergerie);

/** Page Hope Conciergerie (FR et EN). Contenu : app/content/conciergerie.js */
export default function Conciergerie() {
  return <ConciergeriePage />;
}
