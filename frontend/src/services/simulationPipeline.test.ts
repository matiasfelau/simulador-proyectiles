import { describe, expect, it } from "vitest";
import { SimulationInput } from "../types/simulation";
import { solveByBisection } from "./numerical/bisection";
import { centralDifference } from "./numerical/finiteDifference";
import { integrateSimpsonThreeEighths } from "./numerical/simpson38";
import { runSimulation } from "./simulationPipeline";

function input(initial: Partial<SimulationInput["initial"]> = {}, step = 0.1): SimulationInput {
  return {
    global: { maxIterations: 500, decimalPrecision: 6, tolerance: 1e-8, step },
    initial: { initialVelocity: 40, launchAngleDeg: 40, gravity: 9.81, ...initial },
  };
}

/** Solución analítica del tiro oblicuo sin rozamiento. */
function analytic({ initial }: SimulationInput) {
  const angle = (initial.launchAngleDeg * Math.PI) / 180;
  const vx = initial.initialVelocity * Math.cos(angle);
  const vy = initial.initialVelocity * Math.sin(angle);
  const g = initial.gravity;
  const primitive = (u: number) => (u * Math.sqrt(1 + u * u) + Math.asinh(u)) / 2;

  return {
    range: (2 * vx * vy) / g,
    impactVy: -vy,
    arcLength: ((vx * vx) / g) * 2 * primitive(vy / vx),
  };
}

describe("runSimulation", () => {
  it.each([
    ["valores por defecto", input()],
    ["tiro rasante", input({ launchAngleDeg: 10 }, 0.05)],
    ["tiro casi vertical", input({ launchAngleDeg: 80 })],
    ["gravedad lunar", input({ gravity: 1.62 })],
    ["impacto justo en un paso", input({ initialVelocity: 20, launchAngleDeg: 30, gravity: 10 })],
  ])("coincide con la solución analítica: %s", (_name, params) => {
    const result = runSimulation(params);
    const expected = analytic(params);

    expect(result.impactDistance).toBeCloseTo(expected.range, 5);
    expect(result.impactVerticalVelocity).toBeCloseTo(expected.impactVy, 4);
    expect(Math.abs(result.flightDistance / expected.arcLength - 1)).toBeLessThan(1e-3);
  });

  it("avisa cuando las iteraciones no alcanzan para llegar al suelo", () => {
    const params = input();
    params.global.maxIterations = 5;

    expect(() => runSimulation(params)).toThrow("iteraciones máximas");
  });

  it.each([
    ["ángulo", input({ launchAngleDeg: 90 })],
    ["velocidad", input({ initialVelocity: 0 })],
    ["gravedad", input({ gravity: -1 })],
    ["paso", input({}, 0)],
  ])("rechaza parámetros fuera de rango: %s", (_name, params) => {
    expect(() => runSimulation(params)).toThrow();
  });
});

describe("métodos numéricos", () => {
  it("bisección encuentra la raíz de x² - 2", () => {
    const { root } = solveByBisection({
      f: (x) => x * x - 2,
      a: 0,
      b: 2,
      tolerance: 1e-10,
      maxIterations: 100,
    });

    expect(root).toBeCloseTo(Math.SQRT2, 9);
  });

  it("bisección exige un cambio de signo", () => {
    const f = (x: number) => x * x + 1;

    expect(() => solveByBisection({ f, a: 0, b: 1, tolerance: 1e-6, maxIterations: 10 })).toThrow();
  });

  it("la diferencia central deriva el seno", () => {
    expect(centralDifference({ f: Math.sin, x: 1, h: 1e-4 })).toBeCloseTo(Math.cos(1), 8);
  });

  it("Simpson 3/8 es exacto para polinomios cúbicos", () => {
    const f = (x: number) => 4 * x ** 3 - x;

    expect(integrateSimpsonThreeEighths({ f, a: 0, b: 2, subintervals: 3 })).toBeCloseTo(14, 10);
    expect(() => integrateSimpsonThreeEighths({ f, a: 0, b: 2, subintervals: 4 })).toThrow();
  });
});
