import type { Pose } from "@/types/scene";
import { BODY_LEAD, createBaker, HEAD_LAG, place, type Vector } from "./baker";
import { breathe, clamp, curve, DEGREE, loop, mix } from "./curves";

const PERIOD = 10;
const IN_OVEN = 188;
const RAW: Vector = [245, 238, 227];
const BAKED: Vector = [214, 150, 72];

const getReach = (t: number) =>
  curve(
    loop(t, PERIOD),
    [0.35, 0],
    [0.55, -10],
    [1.1, 90],
    [1.75, IN_OVEN],
    [2.05, IN_OVEN],
    [2.55, 24],
    [3.1, 0],
    [5.2, 0],
    [5.8, 100],
    [6.4, IN_OVEN],
    [6.75, IN_OVEN],
    [7.3, 80],
    [7.9, 0],
  );
const getLowering = (t: number) => curve(loop(t, PERIOD), [8, 0], [8.8, 1], [9, 1], [9.8, 0]);
const getJerk = (t: number) => {
  const c = loop(t, PERIOD);
  return c > 1.95 && c < 3.2 ? curve(c, [1.95, 0], [2.25, 1], [3.2, 0]) : 0;
};

export function bake(svg: SVGSVGElement): Pose {
  const baker = createBaker(svg, 200);
  const peel = baker.find(".pa");
  const tray = baker.find(".forma");
  const cookies = baker.findAll(".crua");
  const ember = baker.find(".nucleo");
  const heat = baker.find(".calor");

  return (t) => {
    const c = loop(t, PERIOD);
    const x = getReach(t);
    const lowering = getLowering(t);
    const reach = x / IN_OVEN;
    const isLoaded = c < 1.85 || (c > 6.55 && c < 8.9);
    const bend = isLoaded
      ? 1.1 * Math.sin(t * 9) * Math.min(1, Math.abs(getReach(t + 0.05) - getReach(t - 0.05)) / 12)
      : 0;
    const y = -Math.sin(Math.PI * clamp(reach, 0, 1)) * 8 + lowering * 124;
    const angle = lowering * 19 + bend;

    const position = `translate(${x} ${y}) rotate(${angle} 200 420)`;
    place(peel, position);
    const isInside = c > 1.85 && c < 6.55;
    place(tray, isInside ? `translate(${IN_OVEN} 0)` : position);

    const golden = c > 8.9 ? 0 : curve(c, [2.6, 0], [5.6, 1]);
    const color = `rgb(${RAW.map((v, i) => Math.round(mix(v, BAKED[i], golden))).join()})`;
    for (const cookie of cookies) {
      cookie.setAttribute("fill", color);
      cookie.setAttribute("ry", String(9 + golden * 3));
    }

    const bodyTime = t + BODY_LEAD;
    const bodyReach = getReach(bodyTime) / IN_OVEN;
    const bodyLowering = getLowering(bodyTime);
    baker.moveBody(
      bodyReach * 92 - getJerk(bodyTime) * 12,
      Math.abs(bodyReach) * 14 + bodyLowering * 64 + breathe(t),
      bodyReach * 6 - getJerk(bodyTime) * 2 + bodyLowering * 3,
    );

    const headTime = t - HEAD_LAG;
    const headReach = getReach(headTime) / IN_OVEN;
    baker.moveHead(
      4 + headReach * 4 + getLowering(headTime) * 7,
      headReach * 0.5 + getLowering(headTime),
    );

    const r = angle * DEGREE;
    const getGrip = (gripX: number) =>
      [
        200 + x + (gripX - 200) * Math.cos(r) + 31 * Math.sin(r),
        420 + y + (gripX - 200) * Math.sin(r) - 31 * Math.cos(r),
      ] as const;
    baker.moveArm("esq", ...getGrip(136), angle * 0.9 - 4, 0.84 + reach * 0.05, [1, -0.5, -0.4]);
    baker.moveArm("dir", ...getGrip(286), angle * 0.9 + 4, 0.86, [1, -0.5, -0.4]);

    ember.setAttribute(
      "opacity",
      String(0.72 + 0.18 * Math.sin(t * 5.3) + 0.1 * Math.sin(t * 11.7)),
    );
    place(heat, `translate(${Math.sin(t * 2.1) * 3} ${-6 - Math.sin(t * 3.3) * 6})`);
  };
}
