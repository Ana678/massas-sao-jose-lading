import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/utils/media";
import { onScroll } from "@/utils/scroll";

export function useSunset(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    return onScroll((y) => {
      if (ref.current && y < innerHeight * 1.2) {
        ref.current.style.transform = `translateY(${y * 0.62}px)`;
      }
    });
  }, [ref]);
}
