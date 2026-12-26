interface SimpsonThreeEighthsInput {
  f: (x: number) => number;
  a: number;
  b: number;
  subintervals: number;
}

/**
 * Integra una función en [a, b] usando Simpson 3/8 compuesto.
 * Requiere una cantidad de subintervalos positiva y múltiplo de 3.
 */
export function integrateSimpsonThreeEighths(input: SimpsonThreeEighthsInput): number {
  const { f, a, b, subintervals } = input;

  if (subintervals <= 0 || !Number.isInteger(subintervals)) {
    throw new Error("La cantidad de subintervalos para Simpson 3/8 debe ser un entero positivo.");
  }

  if (subintervals % 3 !== 0) {
    throw new Error("La cantidad de subintervalos para Simpson 3/8 debe ser múltiplo de 3.");
  }

  if (b <= a) {
    throw new Error("El intervalo de integración para Simpson 3/8 debe cumplir b > a.");
  }

  const h = (b - a) / subintervals;
  let weightedSum = f(a) + f(b);

  for (let i = 1; i < subintervals; i += 1) {
    const x = a + i * h;
    const weight = i % 3 === 0 ? 2 : 3;
    weightedSum += weight * f(x);
  }

  return (3 * h * weightedSum) / 8;
}
