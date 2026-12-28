export const DEGREE = Math.PI / 180;

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export type Mark = [time: number, value: number];

/**
 * Curva que passa pelos marcos. Só para onde o movimento inverte ou descansa;
 * nos marcos de passagem a velocidade continua, sem freadas no meio do gesto.
 */
export function curve(t: number, ...marks: Mark[]) {
  const last = marks.length - 1;
  if (t <= marks[0][0]) return marks[0][1];
  if (t >= marks[last][0]) return marks[last][1];

  let i = 0;
  while (t > marks[i + 1][0]) i++;

  const span = (k: number) => marks[k + 1][0] - marks[k][0];
  const slope = (k: number) => (marks[k + 1][1] - marks[k][1]) / span(k);
  const speed = (k: number) => {
    if (k === 0 || k === last) return 0;
    const a = slope(k - 1);
    const b = slope(k);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };

  const h = span(i);
  const u = (t - marks[i][0]) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * marks[i][1] +
    (u3 - 2 * u2 + u) * h * speed(i) +
    (3 * u2 - 2 * u3) * marks[i + 1][1] +
    (u3 - u2) * h * speed(i + 1)
  );
}

/** Sai de `from` já com a velocidade `speed` e chega parado em `to`. */
export function glide(
  t: number,
  start: number,
  end: number,
  from: number,
  to: number,
  speed: number,
) {
  const h = end - start;
  const u = clamp((t - start) / h, 0, 1);
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * from + (u3 - 2 * u2 + u) * h * speed + (3 * u2 - 2 * u3) * to;
}

export const spring = (s: number, frequency: number, damping: number) =>
  s > 0 ? Math.sin(s * frequency) * Math.exp(-s * damping) : 0;

export const loop = (t: number, period: number) => ((t % period) + period) % period;

export const breathe = (t: number) => Math.sin(t * 1.9) * 1.4;
