import type { Pose } from "@/types/scene";
import { BODY_LEAD, createBaker, HEAD_LAG, place } from "./baker";
import { breathe, curve, spring } from "./curves";

const PERIOD = 2.1;

/** Fase do gesto, de 0 a 1, e o lado que faz mais força. */
const getPhase = (t: number) => {
  const turns = t / PERIOD;
  const turn = Math.floor(turns);
  return [turns - turn, turn % 2 ? 1 : -1] as const;
};
const getForce = (c: number) =>
  curve(c, [0, 0], [0.13, 0.5], [0.3, 1], [0.42, 1], [0.6, 0], [1, 0]);
const getShift = (c: number) => curve(c, [0, 0], [0.3, 1], [0.44, 1], [0.9, 0], [1, 0]);

export function knead(svg: SVGSVGElement): Pose {
  const baker = createBaker(svg, 400);
  const dough = baker.find(".massa");
  const lines = baker.find(".riscos");
  const flour = baker.find(".po");

  return (t) => {
    const [c, side] = getPhase(t);
    const [bodyPhase, bodySide] = getPhase(t + BODY_LEAD);
    const [headPhase, headSide] = getPhase(t - HEAD_LAG + PERIOD * 2);

    const squash =
      curve(c, [0, 0.1], [0.13, 0.55], [0.3, 1], [0.44, 1], [0.62, 0.5], [0.8, 0.22], [1, 0.1]) +
      0.07 * spring((c - 0.5) * PERIOD, 15, 5);
    const y = 556;
    const w = 152 + squash * 42;
    const h = 112 - squash * 44;
    const top = y - h;
    const m = 400 + side * getShift(c) * 13;
    const lift = curve(c, [0.42, 0], [0.62, 26], [0.8, 20], [1, 0]);
    const dent = curve(c, [0, 2], [0.13, 11], [0.3, 19], [0.44, 19], [0.7, 6], [1, 2]);

    dough.setAttribute(
      "d",
      `M${m - w} ${y}C${m - w - 18} ${y - h * 0.5} ${m - w * 0.8} ${top + 6} ${m - 104} ${top + 1}Q${m - 62} ${top + dent * 1.7} ${m} ${top + dent * 0.35 - 5}Q${m + 62} ${top + dent * 1.7} ${m + 104} ${top + 1}C${m + w * 0.8} ${top + 6} ${m + w + 18} ${y - h * 0.5} ${m + w} ${y}Q${m} ${y + 26} ${m - w} ${y}Z`,
    );
    place(lines, `translate(${m} ${y}) scale(${w / 160} ${h / 104})`);

    const bodyShift = bodySide * getShift(bodyPhase);
    baker.moveBody(bodyShift * 9, getForce(bodyPhase) * 27 + breathe(t), bodyShift * 1.6);
    baker.moveHead(
      headSide * getShift(headPhase) * 4 + Math.sin(t * 0.7) * 1.4,
      getForce(headPhase),
    );

    for (const s of [-1, 1]) {
      const strength = 1 - (s === side ? 0 : 0.35) * getShift(c);
      baker.moveArm(
        s < 0 ? "esq" : "dir",
        m + s * (72 + squash * 7 - lift * 0.35),
        top - 36 + dent * strength - lift,
        s * (24 - getForce(c) * 10 + lift * 0.35),
        0.84 + getForce(c) * 0.09,
        [1, -0.1, -0.5],
      );
    }

    const p = curve(c, [0.24, 0], [0.4, 0.7], [0.62, 1]);
    flour.setAttribute("opacity", String(p > 0 && p < 1 ? 1 - p : 0));
    place(
      flour,
      `translate(${-400 * p * 0.16} ${-Math.sin(p * Math.PI * 0.75) * 24}) scale(${1 + p * 0.16} 1)`,
    );
  };
}
