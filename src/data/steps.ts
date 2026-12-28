import type { SceneId } from "@/types/scene";

export const STEPS: { scene: SceneId; name: string; description: string }[] = [
  { scene: "knead", name: "Sovar", description: "Farinha e força de braço." },
  { scene: "roll", name: "Abrir", description: "Tudo na mesma altura." },
  { scene: "cut", name: "Cortar", description: "No copo de alumínio." },
  { scene: "bake", name: "Assar", description: "Na ponta da pá, até dourar." },
  { scene: "pack", name: "Embalar", description: "Uma em cima da outra." },
];
