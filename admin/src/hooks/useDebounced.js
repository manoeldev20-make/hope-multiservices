import { useEffect, useState } from "react";

/** Valeur prise en compte après une courte pause : une recherche par mot, pas par lettre. */
export function useDebounced(value, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
