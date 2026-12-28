import { expect, it } from "vitest";
import { curve, loop, spring } from "./curves";

it("passa pelos marcos e fica parada fora deles", () => {
  const at = (t: number) => curve(t, [0, 10], [1, 20], [2, 5]);
  expect([at(-1), at(0), at(1), at(2), at(9)]).toEqual([10, 10, 20, 5, 5]);
});

it("não passa do ponto entre dois marcos", () => {
  for (let t = 0; t <= 1; t += 0.05) {
    const value = curve(t, [0, 0], [1, 1], [2, 0]);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(1);
  }
});

it("repete o tempo, mesmo antes do zero", () => {
  expect(loop(5, 2)).toBe(1);
  expect(loop(-0.5, 2)).toBe(1.5);
});

it("só balança depois da batida", () => {
  expect(spring(-1, 30, 9)).toBe(0);
  expect(spring(0.05, 30, 9)).toBeGreaterThan(0);
});
