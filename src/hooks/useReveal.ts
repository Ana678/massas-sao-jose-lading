import { useLayoutEffect } from "react";
import { prefersReducedMotion } from "@/utils/media";

/**
 * Tudo que tem data-reveal sobe de leve na primeira vez que aparece.
 * O que já está na tela não se mexe. O visual está em styles/reveal.css.
 */
export function useReveal() {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;

    const finish = (element: HTMLElement) => {
      element.dataset.reveal = "";
      element.style.removeProperty("--order");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, order) => {
            const element = target as HTMLElement;
            observer.unobserve(element);
            element.style.setProperty("--order", String(order));
            element.dataset.reveal = "shown";
            element.addEventListener("transitionend", () => finish(element), { once: true });
          });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const elements = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(
      (element) => element.getBoundingClientRect().top >= innerHeight,
    );
    for (const element of elements) {
      element.dataset.reveal = "hidden";
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      elements.forEach(finish);
    };
  }, []);
}
