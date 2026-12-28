/** Avisa a posição da rolagem, no máximo uma vez por quadro. Devolve a função que cancela. */
export function onScroll(listener: (y: number) => void) {
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      listener(Math.max(0, scrollY));
    });
  };
  addEventListener("scroll", schedule, { passive: true });

  return () => {
    removeEventListener("scroll", schedule);
    cancelAnimationFrame(frame);
  };
}
