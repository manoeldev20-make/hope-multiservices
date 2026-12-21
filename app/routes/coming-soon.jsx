import { ComingSoonPage } from "~/components/pages/HubPages";
import { hubs } from "~/content/hubs";
import { stripLocale } from "~/lib/links";

export function meta({ location }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const page = hubs[lng].soon.pages[stripLocale(location.pathname).replace(/\/$/, "")];
  return [{ title: `${page?.title ?? "Hope Multiservices"} · Hope Multiservices` }, { name: "robots", content: "noindex" }];
}

/** Pages « Bientôt disponible » : FAQ, mentions légales, CGV, confidentialité (FR et EN). */
export default function ComingSoon() {
  return <ComingSoonPage />;
}
