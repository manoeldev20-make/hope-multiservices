import { NotFoundPage } from "~/components/pages/HubPages";

export const meta = () => [{ title: "404 · Hope Multiservices" }, { name: "robots", content: "noindex" }];

/** Page introuvable (adresses inconnues). */
export default function NotFound() {
  return <NotFoundPage />;
}
