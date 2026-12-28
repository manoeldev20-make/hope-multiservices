import { useEffect, useState } from "react";

import { BUILD_TIME } from "~/config/tourism";

/** Date du jour : celle de la construction au pré-rendu, puis celle du navigateur (pas de décalage à l'hydratation). */
export function useNow() {
  const [now, setNow] = useState(BUILD_TIME);
  useEffect(() => setNow(Date.now()), []);
  return now;
}
