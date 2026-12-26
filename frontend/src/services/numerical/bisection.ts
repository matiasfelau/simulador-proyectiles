import { BisectionIteration, BisectionResult } from "../../types/simulation";

interface BisectionInput {
  f: (x: number) => number;
  a: number;
  b: number;
  tolerance: number;
  maxIterations: number;
}

export function solveByBisection(input: BisectionInput): BisectionResult {
  let a = input.a;
  let b = input.b;
  let fa = input.f(a);
  let fb = input.f(b);

  // El impacto puede caer justo en un paso de la malla: ese extremo ya es la raíz.
  for (const [root, value] of [[a, fa], [b, fb]]) {
    if (Math.abs(value) <= input.tolerance) {
      return { root, iterations: [{ iteration: 0, a, b, c: root, fc: value, err: 0 }] };
    }
  }

  if (fa * fb >= 0) {
    throw new Error("Bisección requiere extremos con signos opuestos.");
  }

  const iterations: BisectionIteration[] = [];

  for (let i = 1; i <= input.maxIterations; i += 1) {
    const c = (a + b) / 2;
    const fc = input.f(c);
    const err = Math.abs(b - a) / 2;

    iterations.push({
      iteration: i,
      a,
      b,
      c,
      fc,
      err,
    });

    if (err <= input.tolerance || Math.abs(fc) <= input.tolerance) {
      return {
        root: c,
        iterations,
      };
    }

    if (fa * fc < 0) {
      b = c;
      fb = fc;
    } else {
      a = c;
      fa = fc;
    }
  }

  const last = iterations[iterations.length - 1];
  return {
    root: last.c,
    iterations,
  };
}
