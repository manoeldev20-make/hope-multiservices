import { useLocation } from "react-router";

import { pagePhoto, photoFocus, photoName, useContentVersion } from "~/lib/editable";
import { stripLocale } from "~/lib/links";

/**
 * Photo d'une page, remplaçable depuis le tableau de bord (écran « Contenus »).
 * S'emploie comme <img>. slot : nom de l'emplacement quand la même photo sert plusieurs fois sur la page
 * (par défaut, le nom du fichier).
 */
export function Img({ slot, src, srcSet, sizes, style, ...props }) {
  useContentVersion();
  const page = stripLocale(useLocation().pathname).replace(/(.)\/$/, "$1");
  const custom = pagePhoto(page, slot ?? photoName(src));
  const url = custom ?? src;
  const focus = photoFocus(url);
  return <img src={url?.split("#")[0]} srcSet={custom ? undefined : srcSet} sizes={custom ? undefined : sizes} style={focus ? { ...style, objectPosition: focus } : style} {...props} />;
}
