import bakeDrawing from "@/assets/scenes/bake.svg?raw";
import cutDrawing from "@/assets/scenes/cut.svg?raw";
import kneadDrawing from "@/assets/scenes/knead.svg?raw";
import packDrawing from "@/assets/scenes/pack.svg?raw";
import rollDrawing from "@/assets/scenes/roll.svg?raw";
import { bake } from "@/scenes/bake";
import { cut } from "@/scenes/cut";
import { knead } from "@/scenes/knead";
import { pack } from "@/scenes/pack";
import { roll } from "@/scenes/roll";
import type { Pose, SceneId } from "@/types/scene";
import { getSvgContent } from "@/utils/svg";

interface Drawing {
  label: string;
  viewBox: string;
  // O objeto precisa ser sempre o mesmo: se mudasse, o React trocaria os nós que a animação segura.
  content: { __html: string };
  createPose: (svg: SVGSVGElement) => Pose;
}

export const DRAWINGS: Record<SceneId, Drawing> = {
  knead: {
    label: "Padeiro de touca e luvas sovando a massa na mesa",
    viewBox: "90 0 620 600",
    content: getSvgContent(kneadDrawing),
    createPose: knead,
  },
  roll: {
    label: "Padeiro de touca e luvas abrindo a massa com o rolo",
    viewBox: "90 0 620 600",
    content: getSvgContent(rollDrawing),
    createPose: roll,
  },
  cut: {
    label: "Padeiro de touca e luvas cortando a massa em círculos com um copo de alumínio",
    viewBox: "90 0 620 600",
    content: getSvgContent(cutDrawing),
    createPose: cut,
  },
  bake: {
    label: "Padeiro de touca e luvas levando a assadeira ao forno com a pá",
    viewBox: "0 0 800 600",
    content: getSvgContent(bakeDrawing),
    createPose: bake,
  },
  pack: {
    label: "Padeiro de touca e luvas empilhando bolachas no pacote",
    viewBox: "90 0 620 600",
    content: getSvgContent(packDrawing),
    createPose: pack,
  },
};
