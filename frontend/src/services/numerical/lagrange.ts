import { LagrangeNode, LagrangeResult, RK4Point } from "../../types/simulation";
import { numberToLatex } from "../math/fraction";

const EPSILON = 1e-12;

function multiplyByLinearTerm(coefficients: number[], root: number): number[] {
  const result = new Array(coefficients.length + 1).fill(0);

  for (let i = 0; i < coefficients.length; i += 1) {
    result[i] += -root * coefficients[i];
    result[i + 1] += coefficients[i];
  }

  return result;
}

function addScaled(target: number[], source: number[], scale: number): number[] {
  const maxLength = Math.max(target.length, source.length);
  const result = new Array(maxLength).fill(0);

  for (let i = 0; i < maxLength; i += 1) {
    const a = i < target.length ? target[i] : 0;
    const b = i < source.length ? source[i] : 0;
    result[i] = a + b * scale;
  }

  return result;
}

function evaluatePolynomial(coefficients: number[], x: number): number {
  let result = 0;
  for (let i = coefficients.length - 1; i >= 0; i -= 1) {
    result = result * x + coefficients[i];
  }
  return result;
}

function coefficientToLatex(value: number, power: number): string {
  const absolute = Math.abs(value);

  if (power === 0) {
    return numberToLatex(absolute);
  }

  const coefficientLatex = Math.abs(absolute - 1) < EPSILON ? "" : numberToLatex(absolute);
  if (power === 1) {
    return `${coefficientLatex}x`;
  }

  return `${coefficientLatex}x^{${power}}`;
}

function polynomialToLatex(coefficients: number[]): string {
  const terms: string[] = [];

  for (let power = coefficients.length - 1; power >= 0; power -= 1) {
    const coefficient = coefficients[power];
    if (Math.abs(coefficient) < EPSILON) {
      continue;
    }

    const sign = coefficient < 0 ? "-" : "+";
    const term = coefficientToLatex(coefficient, power);

    if (terms.length === 0) {
      terms.push(sign === "-" ? `-${term}` : term);
      continue;
    }

    terms.push(`${sign} ${term}`);
  }

  if (terms.length === 0) {
    return "y(x)=0";
  }

  return `y(x)=${terms.join(" ")}`;
}

export function selectLagrangeNodes(
  points: RK4Point[],
  previousImpactIndex: number,
  nextImpactIndex: number,
): LagrangeNode[] {
  if (previousImpactIndex < 2) {
    throw new Error(
      "No hay un punto intermedio valido para Lagrange. Disminuye el paso para obtener mas nodos.",
    );
  }

  const origin = points[0];
  const intermediateIndex = Math.max(1, Math.floor(previousImpactIndex / 2));
  const intermediate = points[intermediateIndex];
  const beforeImpact = points[previousImpactIndex];
  const afterImpact = points[nextImpactIndex];

  return [
    { x: origin.x, y: origin.y, label: "Origen" },
    { x: intermediate.x, y: intermediate.y, label: "Intermedio" },
    { x: beforeImpact.x, y: beforeImpact.y, label: "Anterior al impacto" },
    { x: afterImpact.x, y: afterImpact.y, label: "Siguiente al impacto" },
  ];
}

export function interpolateLagrange(nodes: LagrangeNode[]): LagrangeResult {
  const n = nodes.length;
  let polynomial: number[] = [0];

  for (let i = 0; i < n; i += 1) {
    let basis: number[] = [1];
    let denominator = 1;

    for (let j = 0; j < n; j += 1) {
      if (i === j) {
        continue;
      }

      basis = multiplyByLinearTerm(basis, nodes[j].x);
      denominator *= nodes[i].x - nodes[j].x;
    }

    if (Math.abs(denominator) < EPSILON) {
      throw new Error("No se pudo construir Lagrange: nodos repetidos o invalidos.");
    }

    polynomial = addScaled(polynomial, basis, nodes[i].y / denominator);
  }

  const cleanedCoefficients = polynomial.map((value) => (Math.abs(value) < EPSILON ? 0 : value));

  return {
    coefficients: cleanedCoefficients,
    nodes,
    latexExpression: polynomialToLatex(cleanedCoefficients),
    evaluate: (x: number) => evaluatePolynomial(cleanedCoefficients, x),
  };
}
