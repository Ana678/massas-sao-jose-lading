import type { Pose } from "@/types/scene";
import { BODY_LEAD, createBaker, HEAD_LAG, place } from "./baker";
import { breathe, curve, loop } from "./curves";

const COLUMNS = [392, 488, 584];
const CUT = 1.55;
const CUTS_END = CUT * 3;
const PERIOD = CUTS_END + 2.5;

const getCupX = (t: number) =>
  curve(
    loop(t, PERIOD),
    [0, COLUMNS[0]],
    [CUT - 0.42, COLUMNS[0]],
    [CUT + 0.12, COLUMNS[1]],
    [2 * CUT - 0.42, COLUMNS[1]],
    [2 * CUT + 0.12, COLUMNS[2]],
    [CUTS_END - 0.35, COLUMNS[2]],
    [CUTS_END + 1.3, COLUMNS[0]],
    [PERIOD, COLUMNS[0]],
  );
const getPress = (t: number) => {
  const c = loop(t, PERIOD);
  return c < CUTS_END ? curve(c % CUT, [0.12, 0], [0.4, 0.72], [0.54, 1], [0.86, 1], [1.2, 0]) : 0;
};
const getWindUp = (t: number) => {
  const c = loop(t, PERIOD);
  return c < CUTS_END ? curve(c % CUT, [0, 0], [0.16, 1], [0.34, 0], [CUT, 0]) : 0;
};
const getPull = (t: number) =>
  curve(
    loop(t, PERIOD),
    [CUTS_END + 0.35, 0],
    [CUTS_END + 1, 0.5],
    [CUTS_END + 1.45, 0.5],
    [CUTS_END + 2.1, 1],
  );
const getHandX = (t: number) =>
  curve(
    loop(t, PERIOD),
    [CUTS_END + 0.35, 262],
    [CUTS_END + 1, 118],
    [CUTS_END + 1.45, 262],
    [CUTS_END + 2.1, 118],
    [PERIOD, 262],
  );
const getHandLift = (t: number) =>
  curve(
    loop(t, PERIOD),
    [CUTS_END + 1, 0],
    [CUTS_END + 1.22, 26],
    [CUTS_END + 1.45, 0],
    [CUTS_END + 2.1, 0],
    [CUTS_END + 2.3, 26],
    [PERIOD, 0],
  );

export function cut(svg: SVGSVGElement): Pose {
  const baker = createBaker(svg, 400);
  const sheet = baker.find(".tapete");
  const shadow = baker.find(".sombra");
  const holes = baker.findAll(".furo");

  return (t) => {
    const c = loop(t, PERIOD);
    const x = getCupX(t);
    const press = getPress(t);
    const twist = c < CUTS_END ? curve(c % CUT, [0.52, 0], [0.64, 1], [0.8, -1], [0.95, 0]) : 0;
    const y = 330 - getWindUp(t) * 9 + press * 70;

    const bodyTime = t + BODY_LEAD;
    const bodyX = (getCupX(bodyTime) - 488) / 96;
    const bodyPull = (262 - getHandX(bodyTime)) / 144;
    baker.moveBody(
      bodyX * 15 - bodyPull * 40,
      getPress(bodyTime) * 15 + bodyPull * 12 + breathe(t),
      bodyX * 1.4 - bodyPull * 3,
    );

    const headTime = t - HEAD_LAG;
    const headPull = (262 - getHandX(headTime)) / 144;
    baker.moveHead(
      ((getCupX(headTime) - 488) / 96) * 3.5 + 2 - headPull * 9,
      0.35 + getPress(headTime) * 0.6,
    );

    baker.moveArm("dir", x + twist * 3, y, twist * 6, 0.84 + press * 0.06, [0.9, -0.55, -0.4]);
    place(shadow, `translate(${x} 524) scale(${0.8 + press * 0.2})`);
    shadow.setAttribute("opacity", String(0.12 + press * 0.3));
    baker.moveArm(
      "esq",
      getHandX(t),
      462 - getHandLift(t) + press * 2,
      8 + bodyPull * 14,
      0.88,
      [1, 0.1, -0.5],
    );
    place(sheet, `translate(${-288 * getPull(t)} 0)`);
    holes.forEach((hole, i) => hole.setAttribute("opacity", c > i * CUT + 0.52 ? "1" : "0"));
  };
}
