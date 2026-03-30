interface CentralDifferenceInput {
  f: (x: number) => number;
  x: number;
  h: number;
}

export function centralDifference(input: CentralDifferenceInput): number {
  if (input.h <= 0) {
    throw new Error("El paso h para diferencia finita central debe ser positivo.");
  }

  const fxPlus = input.f(input.x + input.h);
  const fxMinus = input.f(input.x - input.h);

  return (fxPlus - fxMinus) / (2 * input.h);
}
