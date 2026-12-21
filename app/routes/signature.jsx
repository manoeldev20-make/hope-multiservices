import { useParams } from "react-router";

import {
  SignatureAudiences,
  SignatureFinal,
  SignatureHero,
  SignatureIntro,
  SignatureServices,
} from "~/components/sections/SignatureSections";
import { SIGNATURE_THEME } from "~/config/signature";
import { i18nInstances } from "~/i18n";

export function meta({ location, params }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const t = i18nInstances[lng].t;
  const tags = [
    { title: t("meta.signatureTitle") },
    { name: "description", content: t("meta.signatureDescription") },
  ];
  // Aperçu d'une version (/signature/nuit, /signature/classique) : non indexé
  return params.theme ? [...tags, { name: "robots", content: "noindex" }] : tags;
}

/**
 * Page de la marque Hope Signature (pôle premium, sans prix affiché). FR et EN (TDR §6.2).
 * Deux apparences, même contenu : « classique » et « nuit » (voir app/config/signature.js).
 */
export default function Signature() {
  const { theme: preview } = useParams();
  const theme = preview === "nuit" || preview === "classique" ? preview : SIGNATURE_THEME;
  return (
    <div className={theme === "nuit" ? "sig-nuit pb-1" : undefined}>
      <SignatureHero />
      <SignatureIntro />
      <SignatureAudiences />
      <SignatureServices />
      <SignatureFinal />
    </div>
  );
}
