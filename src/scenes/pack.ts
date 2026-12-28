import type { Pose } from "@/types/scene";
import { BODY_LEAD, createBaker, HEAD_LAG, place, type Side } from "./baker";
import { breathe, clamp, curve, DEGREE, glide, loop, mix, spring } from "./curves";

const GRIP_TO_EDGE = 44; // do punho até a borda do saco, presa entre os dedos e o polegar
const COOKIE = 1.7;
const FULL = COOKIE * 5;
const PERIOD = FULL + 3.7;
const BAG_X = 384;
const BOTTOM = 586;
const RELEASE = 1.24;

const getFingertip = (x: number, y: number, angle: number) =>
  [x - 66 * Math.sin(angle * DEGREE), y + 66 * Math.cos(angle * DEGREE)] as const;
const getFallTime = (i: number) => 0.3 * Math.sqrt((BOTTOM - 20 - i * 22 - 408) / 158);

// Daqui em diante, f é o tempo contado a partir do saco cheio.
const getClosing = (f: number) => curve(f, [0.45, 0], [0.9, 1]);
const getSlide = (f: number) => curve(f, [1.05, 0], [1.3, 34], [1.55, 95], [2.15, 230]);
const getBagX = (f: number) => (f < 2.3 ? BAG_X : curve(f, [2.3, 66], [2.7, 200], [3.25, BAG_X]));
const getMouth = (f: number) =>
  f < 2.3 ? 72 - getClosing(f) * 46 : curve(f, [2.75, 10], [3.45, 72]);

const getRightHand = (t: number) => {
  const c = loop(t, PERIOD);
  const u = c % COOKIE;
  const f = c - FULL;
  if (f < 0) {
    return [
      curve(
        u,
        [0, 424],
        [0.26, 505],
        [0.53, 604],
        [0.66, 604],
        [0.94, 505],
        [1.2, 424],
        [COOKIE, 424],
      ),
      curve(
        u,
        [0, 346],
        [0.18, 332],
        [0.53, 440],
        [0.66, 440],
        [1.0, 336],
        [1.2, 346],
        [COOKIE, 346],
      ),
      curve(u, [0, 30], [0.53, -6], [0.66, -6], [1.18, 30], [COOKIE, 30]),
    ] as const;
  }
  const angle = curve(f, [0, 30], [0.45, 34], [1.55, 34], [2.5, 30]);
  return f < 1.55
    ? ([
        curve(f, [0, 424], [0.45, BAG_X + 97], [0.9, BAG_X + 51]),
        curve(f, [0, 346], [0.45, 400]) + getSlide(f),
        angle,
      ] as const)
    : ([
        curve(f, [1.55, BAG_X + 51], [2.5, 424]),
        glide(f, 1.55, 2.6, 495, 346, 234),
        angle,
      ] as const);
};

const getLeftHand = (t: number) => {
  const f = loop(t, PERIOD) - FULL;
  if (f < 1.55) return [BAG_X - getMouth(f) - 25, 400 + Math.max(0, getSlide(f)), -34] as const;

  const angle = curve(f, [1.55, -34], [2.2, 22], [2.4, 22], [3.25, -34]);
  if (f < 2.3) {
    const target = 66 - 10 + GRIP_TO_EDGE * Math.sin(22 * DEGREE);
    return [
      curve(f, [1.55, BAG_X - 51], [2.3, target]),
      glide(f, 1.55, 2.3, 495, 400, 234),
      angle,
    ] as const;
  }
  return [
    getBagX(f) - getMouth(f) + GRIP_TO_EDGE * Math.sin(angle * DEGREE),
    400 - curve(f, [2.3, 0], [2.75, 14], [3.25, 0]),
    angle,
  ] as const;
};

/** O quanto o corpo segue cada mão: [direita de lado, direita para baixo, esquerda]. */
const getFollow = (t: number) => {
  const [rightX, rightY] = getRightHand(t);
  const [leftX] = getLeftHand(t);
  return [
    (rightX - 424) / 180,
    clamp((rightY - 346) / 110, 0, 1.3),
    clamp((287 - leftX) / 256, 0, 1),
  ] as const;
};

export function pack(svg: SVGSVGElement): Pose {
  const baker = createBaker(svg, 400);
  const looseCookie = baker.find(".solta");
  const bag = baker.find(".saco");
  const plastic = baker.find(".plastico");
  const shine = baker.find(".brilho");
  const pile = baker.findAll(".pilha");

  const getHand = (side: Side) => ({
    back: baker.find(`.mao-tras.${side}`),
    thumb: baker.find(`.mao-tras.${side} .polegar`),
    front: baker.find(`.mao.${side}`),
    fingers: baker.findAll(`.mao.${side} .dedo`),
  });
  const hands = { esq: getHand("esq"), dir: getHand("dir") };

  /** `open`: 0 segurando, 1 dedos bem abertos. O polegar fica atrás do que a mão segura. */
  const grip = (side: Side, open: number) => {
    const hand = hands[side];
    place(hand.back, hand.front.getAttribute("transform")!);
    place(hand.thumb, `rotate(${-open * 20} 22 14)`);
    for (const finger of hand.fingers) {
      const { x, a } = finger.dataset;
      place(finger, `translate(${x} 30) rotate(${Number(a) * (1 + open * 1.9)})`);
    }
  };

  return (t) => {
    const c = loop(t, PERIOD);
    const i = Math.floor(c / COOKIE);
    const u = c % COOKIE;
    const f = c - FULL;
    const isFilling = f < 0;
    const [x, y, angle] = getRightHand(t);
    const [leftX, leftY, leftAngle] = getLeftHand(t);

    let sinceHit = f + COOKIE - RELEASE - getFallTime(4);
    if (isFilling) {
      sinceHit = u - RELEASE - getFallTime(i);
      if (sinceHit < 0 && i > 0) sinceHit = u + COOKIE - RELEASE - getFallTime(i - 1);
    }
    const shake = spring(sinceHit, 30, 9);

    const isNewBag = f >= 2.3;
    const mouth = getMouth(f);
    const width = isNewBag ? curve(f, [2.75, 10], [3.45, 66]) : 66;
    const closing = isNewBag ? 0 : getClosing(f);
    const top = isNewBag
      ? leftY + GRIP_TO_EDGE * Math.cos(leftAngle * DEGREE) - BOTTOM
      : 436 - BOTTOM;
    const slide = isNewBag ? 0 : getSlide(f);
    const neck = -158 + closing * 26;
    plastic.setAttribute(
      "d",
      `M${-width - 4} -4L${-width + closing * 5} ${neck + 52 + shake * 2}Q${-mix(width, mouth, 0.7)} ${neck + 24} ${-mouth} ${top}Q0 ${top + 14 - closing * 8} ${mouth} ${top}Q${mix(width, mouth, 0.7)} ${neck + 24} ${width - closing * 5} ${neck + 52 - shake * 2}L${width + 4} -4Q0 10 ${-width - 4} -4Z`,
    );
    place(shine, `scale(${width / 66} 1)`);
    place(bag, `translate(${getBagX(f)} ${BOTTOM + slide}) scale(${1 + slide / 900})`);

    pile.forEach((cookie, n) => {
      const hasLanded = !isFilling || n < i || (n === i && u >= RELEASE + getFallTime(i));
      cookie.setAttribute("opacity", !isNewBag && hasLanded ? "1" : "0");
      place(
        cookie,
        `translate(${n % 2 ? 3 : -3} ${(-Math.abs(shake) * 2.4 * (n + 1)) / 3}) rotate(${n % 2 ? 1.5 : -1})`,
      );
    });

    const fallTime = u - RELEASE;
    const isHeld = isFilling && u >= 0.6 && u < RELEASE;
    const isFalling = isFilling && fallTime >= 0 && fallTime < getFallTime(i);
    looseCookie.setAttribute("opacity", isHeld || isFalling ? "1" : "0");
    if (isHeld) {
      const [tipX, tipY] = getFingertip(x, y, angle);
      place(looseCookie, `translate(${tipX} ${tipY}) rotate(${angle * 0.5})`);
    }
    if (isFalling) {
      const q = fallTime / getFallTime(i);
      const [tipX, tipY] = getFingertip(424, 346, 30);
      place(
        looseCookie,
        `translate(${mix(tipX, BAG_X, q)} ${mix(tipY, BOTTOM - 20 - i * 22, q * q)}) rotate(${mix(15, 0, q)})`,
      );
    }

    const [bodyX, bodyDown, bodyLeft] = getFollow(t + BODY_LEAD);
    const [headX, headDown, headLeft] = getFollow(t - HEAD_LAG);
    baker.moveBody(
      bodyX * 22 - bodyLeft * 62,
      bodyDown * 20 + breathe(t),
      bodyX * 2 - bodyLeft * 5,
    );
    baker.moveHead(-2 + headX * 9 - headLeft * 9, 0.3 + headDown * 0.6);
    baker.moveArm("esq", leftX, leftY, leftAngle, 0.84, [1, 0, -0.5]);
    baker.moveArm("dir", x, y, angle, 0.84, [1, -0.35, -0.5]);

    const open = isFilling
      ? curve(
          u,
          [0, 0],
          [0.38, 1],
          [0.5, 1],
          [0.6, 0],
          [RELEASE - 0.05, 0],
          [RELEASE + 0.05, 1],
          [COOKIE - 0.1, 0],
        )
      : curve(f, [0.1, 0], [0.3, 1], [0.45, 0], [1.5, 0], [1.6, 1], [2.2, 0]);
    grip("dir", open);
    grip("esq", curve(f, [1.5, 0], [1.65, 0.8], [2.2, 0]));
  };
}
