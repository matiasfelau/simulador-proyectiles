interface Fraction {
  numerator: number;
  denominator: number;
}

const EPSILON = 1e-12;

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = x % y;
    x = y;
    y = temp;
  }
  return x;
}

function normalizeFraction(value: Fraction): Fraction {
  if (value.denominator === 0) {
    throw new Error("Denominador invalido en representacion fraccionaria.");
  }

  const sign = value.denominator < 0 ? -1 : 1;
  const n = value.numerator * sign;
  const d = value.denominator * sign;
  const divisor = gcd(n, d);

  return {
    numerator: n / divisor,
    denominator: d / divisor,
  };
}

export function approximateFraction(
  value: number,
  maxDenominator = 10000,
  tolerance = 1e-9,
): Fraction | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  if (Math.abs(value) < EPSILON) {
    return { numerator: 0, denominator: 1 };
  }

  const sign = value < 0 ? -1 : 1;
  let x = Math.abs(value);

  let h1 = 1;
  let h0 = 0;
  let k1 = 0;
  let k0 = 1;

  for (let i = 0; i < 25; i += 1) {
    const a = Math.floor(x);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;

    if (k2 > maxDenominator) {
      break;
    }

    const approximation = h2 / k2;
    if (Math.abs(approximation - Math.abs(value)) <= tolerance) {
      return normalizeFraction({ numerator: sign * h2, denominator: k2 });
    }

    h0 = h1;
    h1 = h2;
    k0 = k1;
    k1 = k2;

    const fractionalPart = x - a;
    if (fractionalPart < EPSILON) {
      break;
    }
    x = 1 / fractionalPart;
  }

  const rounded = Math.round(value);
  if (Math.abs(rounded - value) <= tolerance) {
    return { numerator: rounded, denominator: 1 };
  }

  return null;
}

export function numberToLatex(value: number): string {
  if (Math.abs(value) < EPSILON) {
    return "0";
  }

  const fraction = approximateFraction(value);
  if (fraction) {
    if (fraction.denominator === 1) {
      return `${fraction.numerator}`;
    }
    return `\\frac{${fraction.numerator}}{${fraction.denominator}}`;
  }

  const scientific = value.toExponential(6);
  const [base, exponent] = scientific.split("e");
  const numericExponent = Number(exponent);

  return `${Number(base)}\\times 10^{${numericExponent}}`;
}
