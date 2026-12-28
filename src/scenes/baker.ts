import { DEGREE } from "./curves";

export type Side = "esq" | "dir";
export type Vector = [x: number, y: number, z: number];

export const BODY_LEAD = 0.09;
export const HEAD_LAG = 0.07;

const SIDES: Side[] = ["esq", "dir"];

const bone = (length: number, a: number, b: number) =>
  `M0 ${-a}A${a} ${a} 0 0 0 0 ${a}L${length} ${b}A${b} ${b} 0 0 0 ${length} ${-b}Z`;

export const place = (element: Element, transform: string) =>
  element.setAttribute("transform", transform);

/**
 * Monta o padeiro desenhado dentro do svg. `cx` é o meio do corpo.
 * O braço é resolvido em três dimensões, porque a mão trabalha à frente do corpo, e só depois
 * achatado na tela: por isso ele encurta quando vem para a frente e o cotovelo nunca troca de lado.
 */
export function createBaker(svg: SVGSVGElement, cx: number) {
  const find = (selector: string, parent: Element = svg) => {
    const element = parent.querySelector(selector);
    if (!element) throw new Error(`O desenho não tem ${selector}.`);
    return element;
  };
  const findAll = (selector: string) => [...svg.querySelectorAll<SVGElement>(selector)];

  const createArm = (side: Side) => {
    const group = find(`.braco.${side}`) as SVGElement;
    const segment = (name: "sup" | "inf") => ({
      outline: find(`.${name}-fora`, group),
      fill: find(`.${name}-dentro`, group),
      carvings: find(`.${name}-talhos`, group),
    });
    return {
      upper: segment("sup"),
      lower: segment("inf"),
      shoulder: find(".junta", group),
      elbow: find(".cotovelo", group),
      hand: find(`.mao.${side}`),
      lengths: group.dataset.l!.split(",").map(Number),
    };
  };

  const torso = find(".corpo");
  const head = find(".cabeca");
  const arms = Object.fromEntries(SIDES.map((side) => [side, createArm(side)])) as Record<
    Side,
    ReturnType<typeof createArm>
  >;

  const drawSegment = (
    segment: ReturnType<typeof createArm>["upper"],
    x: number,
    y: number,
    angle: number,
    visibleLength: number,
    realLength: number,
    a: number,
    b: number,
  ) => {
    const position = `translate(${x} ${y}) rotate(${angle})`;
    segment.outline.setAttribute("d", bone(visibleLength, a + 5, b + 5));
    place(segment.outline, position);
    segment.fill.setAttribute("d", bone(visibleLength, a, b));
    place(segment.fill, position);
    place(segment.carvings, `${position} scale(${visibleLength / realLength} 1)`);
  };

  let base = "";
  let posture = { dx: 0, dy: 0, tilt: 0 };

  return {
    find,
    findAll,

    moveBody(dx: number, dy: number, tilt: number) {
      posture = { dx, dy, tilt };
      base = `translate(${dx} ${dy}) rotate(${tilt} ${cx} 640)`;
      place(torso, base);
    },

    /** `lean`: 0 em pé, 1 bem inclinado sobre a mesa (a cabeça desce e cresce um pouco). */
    moveHead(look: number, lean = 0) {
      place(
        head,
        `${base} translate(${look * 0.5} ${lean * 12}) rotate(${look - posture.tilt * 0.6} ${cx} 226) translate(${cx} 226) scale(${1 + lean * 0.035}) translate(${-cx} -226)`,
      );
    },

    /**
     * x, y: punho na tela. `reach`: quanto do braço está esticado, de 0 a 1.
     * `pole`: para onde o cotovelo aponta [fora, baixo, frente].
     */
    moveArm(side: Side, x: number, y: number, handAngle: number, reach: number, pole: Vector) {
      const arm = arms[side];
      const s = side === "esq" ? -1 : 1;
      const [l1, l2] = arm.lengths;
      const length = l1 + l2;

      const tilt = posture.tilt * DEGREE;
      const rx = s * 98;
      const ry = 298 - 640;
      const shoulderX = cx + posture.dx + rx * Math.cos(tilt) - ry * Math.sin(tilt);
      const shoulderY = 640 + posture.dy + rx * Math.sin(tilt) + ry * Math.cos(tilt);

      let dx = x - shoulderX;
      let dy = y - shoulderY;
      const distance = Math.hypot(dx, dy);
      const fit = Math.min(1, (length * 0.965) / distance);
      dx *= fit;
      dy *= fit;
      const flat = distance * fit;
      const d = Math.min(length * 0.995, ((reach * length) ** 8 + (flat * 1.03) ** 8) ** 0.125);

      const u: Vector = [dx / d, dy / d, Math.sqrt(Math.max(0, d * d - flat * flat)) / d];
      const p: Vector = [s * pole[0], pole[1], pole[2]];
      const pu = p[0] * u[0] + p[1] * u[1] + p[2] * u[2];
      const q = p.map((value, i) => value - pu * u[i]);
      const along = (l1 * l1 + d * d - l2 * l2) / (2 * d);
      const away = Math.sqrt(Math.max(0, l1 * l1 - along * along)) / Math.hypot(...q);

      const elbowX = shoulderX + u[0] * along + q[0] * away;
      const elbowY = shoulderY + u[1] * along + q[1] * away;
      const wristX = shoulderX + dx;
      const wristY = shoulderY + dy;
      const upperLength = Math.hypot(elbowX - shoulderX, elbowY - shoulderY);
      const lowerLength = Math.hypot(wristX - elbowX, wristY - elbowY);
      const upperAngle = Math.atan2(elbowY - shoulderY, elbowX - shoulderX) / DEGREE;
      const lowerAngle = Math.atan2(wristY - elbowY, wristX - elbowX) / DEGREE;

      drawSegment(arm.upper, shoulderX, shoulderY, upperAngle, upperLength, l1, 33, 28);
      drawSegment(arm.lower, elbowX, elbowY, lowerAngle, lowerLength, l2, 28, 21);
      place(arm.shoulder, base);

      const back = Math.min(15, upperLength / 2) / (upperLength || 1);
      arm.elbow.setAttribute(
        "d",
        `M${elbowX} ${elbowY}L${elbowX + (shoulderX - elbowX) * back} ${elbowY + (shoulderY - elbowY) * back}`,
      );
      place(arm.hand, `translate(${wristX} ${wristY}) rotate(${handAngle})`);
    },
  };
}
