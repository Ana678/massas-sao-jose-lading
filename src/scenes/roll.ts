import type { Pose } from "@/types/scene";
import { BODY_LEAD, createBaker, HEAD_LAG, place } from "./baker";
import { breathe, curve, DEGREE, loop } from "./curves";

const PERIOD = 2.1;

const getTurn = (t: number) => loop(t / PERIOD, 1);
const getPush = (t: number) => curve(getTurn(t), [0, 0], [0.3, 0.45], [0.58, 1], [1, 0]);
const getTilt = (t: number) => Math.sin((t / PERIOD) * Math.PI);

export function roll(svg: SVGSVGElement): Pose {
  const baker = createBaker(svg, 400);
  const pin = baker.find(".rolo");
  const dough = baker.find(".estica");
  const shadow = baker.find(".sombra");
  const grains = baker.findAll(".veio");

  return (t) => {
    const push = getPush(t);
    const y = 462 + push * 78;
    const scale = 0.95 + push * 0.1;
    const tilt = getTilt(t) * 1.5;
    const stretch = curve(getTurn(t), [0, 0.45], [0.06, 0.45], [0.6, 0.95], [1, 0.45]);

    place(
      dough,
      `translate(400 ${470 - stretch * 8}) scale(${0.8 + stretch * 0.27} ${0.7 + stretch * 0.36})`,
    );
    place(shadow, `translate(400 ${y + 35}) scale(${scale} 1)`);
    place(pin, `translate(400 ${y}) rotate(${tilt}) scale(${scale})`);

    grains.forEach((grain, i) => {
      const angle = (i / grains.length) * 2 * Math.PI - y / 33;
      const front = Math.cos(angle);
      grain.setAttribute("opacity", front > 0.12 ? "1" : "0");
      place(grain, `translate(0 ${Math.sin(angle) * 30}) scale(1 ${Math.max(0.1, front)})`);
    });

    const bodyTilt = getTilt(t + BODY_LEAD);
    baker.moveBody(bodyTilt * 4, getPush(t + BODY_LEAD) * 34 + breathe(t), bodyTilt * 0.8);
    baker.moveHead(getTilt(t - HEAD_LAG) * 1.6, getPush(t - HEAD_LAG) * 1.1);

    for (const s of [-1, 1]) {
      const r = tilt * DEGREE;
      const d = s * 158 * scale;
      baker.moveArm(
        s < 0 ? "esq" : "dir",
        400 + d * Math.cos(r),
        y + d * Math.sin(r) - 32,
        -s * (4 - push * 3),
        0.86 + push * 0.08,
        [1, -0.05, -0.6],
      );
    }
  };
}
