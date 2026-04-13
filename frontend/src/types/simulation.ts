export interface GlobalParameters {
  maxIterations: number;
  decimalPrecision: number;
  tolerance: number;
  step: number;
}

export interface InitialParameters {
  initialVelocity: number;
  launchAngleDeg: number;
  gravity: number;
}

export interface SimulationInput {
  global: GlobalParameters;
  initial: InitialParameters;
}

export interface RK4Point {
  iteration: number;
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface LagrangeNode {
  x: number;
  y: number;
  label: string;
}

export interface LagrangeResult {
  coefficients: number[];
  nodes: LagrangeNode[];
  latexExpression: string;
  evaluate: (x: number) => number;
}

export interface BisectionIteration {
  iteration: number;
  a: number;
  b: number;
  c: number;
  fc: number;
  err: number;
}

export interface BisectionResult {
  root: number;
  iterations: BisectionIteration[];
}

export interface SimulationResult {
  rk4Points: RK4Point[];
  lagrange: LagrangeResult;
  bisection: BisectionResult;
  impactDistance: number;
  flightDistance: number;
  impactVerticalVelocity: number;
  impactSlope: number;
  boundedCurve: Array<{ x: number; y: number }>;
  modelAnimationPath: Array<{ x: number; y: number }>;
}
