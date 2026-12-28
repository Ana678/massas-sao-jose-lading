import type { Pose } from "@/types/scene";

const SCROLL_REST = 140; // milissegundos sem rolar para voltar ao ritmo cheio
const MAX_STEP = 0.05;

interface Player {
  pose: Pose;
  time: number;
}

const players = new Set<Player>();
let frame = 0;
let previous = 0;
let lastScroll = -Infinity;
let isEvenFrame = false;

const markScroll = () => {
  lastScroll = performance.now();
};

function tick(now: number) {
  const step = Math.min(MAX_STEP, Math.max(0, now - previous) / 1000);
  previous = now;
  // Enquanto a página rola, cada cena é redesenhada quadro sim, quadro não: a rolagem fica com a folga.
  const isScrolling = now - lastScroll < SCROLL_REST;
  isEvenFrame = !isEvenFrame;

  let i = 0;
  for (const player of players) {
    player.time += step;
    if (!isScrolling || (i % 2 === 0) === isEvenFrame) player.pose(player.time);
    i++;
  }
  frame = requestAnimationFrame(tick);
}

export function play(player: Player) {
  if (players.size === 0) {
    previous = performance.now();
    addEventListener("scroll", markScroll, { passive: true });
    frame = requestAnimationFrame(tick);
  }
  players.add(player);

  return () => {
    players.delete(player);
    if (players.size > 0) return;
    cancelAnimationFrame(frame);
    removeEventListener("scroll", markScroll);
  };
}
