import { useEffect, type RefObject } from "react";
import { isSmallScreen } from "@/utils/media";
import { onScroll } from "@/utils/scroll";

const MIN_MOVE = 6;

/**
 * No computador, depois da abertura, o menu some ao descer e volta ao subir.
 * No celular ele fica só no topo da página. Escreve direto em data-* para não renderizar a cada rolagem.
 */
export function useStickyHeader(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let previous = scrollY;

    const release = () => {
      delete header.dataset.pinned;
      delete header.dataset.animated;
      delete header.dataset.visible;
    };

    const stop = onScroll((y) => {
      const move = y - previous;
      const isPinned = "pinned" in header.dataset;

      if (isSmallScreen() || y < (isPinned ? 8 : innerHeight * 0.7)) {
        release();
      } else if (!isPinned) {
        header.dataset.pinned = "";
        void header.offsetHeight; // fixa a posição escondida antes de ligar a transição
        header.dataset.animated = "";
      }

      if (Math.abs(move) < MIN_MOVE) return;
      if (move < 0 && "pinned" in header.dataset) header.dataset.visible = "";
      else delete header.dataset.visible;
      previous = y;
    });

    return () => {
      stop();
      release();
    };
  }, [ref]);
}
