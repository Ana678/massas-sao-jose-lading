import { useEffect } from "react";

/** Quem abre um link como /#contato chega antes de a seção existir: leva até ela ao montar. */
export function useHashScroll() {
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);
}
