import { RK4Point } from "../../types/simulation";

interface RK4Input {
  initialVelocity: number;
  launchAngleDeg: number;
  gravity: number;
  step: number;
  maxIterations: number;
}

interface RK4State {
  x: number;
  y: number;
  vy: number;
}

function degreesToRadians(angleDeg: number): number {
  return (angleDeg * Math.PI) / 180;
}

function derivative(state: RK4State, vx: number, gravity: number): RK4State {
  return {
    x: vx,
    y: state.vy,
    vy: -gravity,
  };
}

function addState(a: RK4State, b: RK4State, factor: number): RK4State {
  return {
    x: a.x + b.x * factor,
    y: a.y + b.y * factor,
    vy: a.vy + b.vy * factor,
  };
}

function rk4Step(state: RK4State, vx: number, gravity: number, h: number): RK4State {
  const k1 = derivative(state, vx, gravity);
  const k2 = derivative(addState(state, k1, h / 2), vx, gravity);
  const k3 = derivative(addState(state, k2, h / 2), vx, gravity);
  const k4 = derivative(addState(state, k3, h), vx, gravity);

  return {
    x: state.x + (h / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
    y: state.y + (h / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
    vy: state.vy + (h / 6) * (k1.vy + 2 * k2.vy + 2 * k3.vy + k4.vy),
  };
}

export function computeTrajectoryRK4(input: RK4Input): RK4Point[] {
  const angleRad = degreesToRadians(input.launchAngleDeg);
  const vx = input.initialVelocity * Math.cos(angleRad);
  const vy0 = input.initialVelocity * Math.sin(angleRad);

  const points: RK4Point[] = [];
  let state: RK4State = { x: 0, y: 0, vy: vy0 };

  points.push({
    iteration: 0,
    t: 0,
    x: state.x,
    y: state.y,
    vx,
    vy: state.vy,
  });

  for (let i = 1; i <= input.maxIterations; i += 1) {
    state = rk4Step(state, vx, input.gravity, input.step);

    points.push({
      iteration: i,
      t: i * input.step,
      x: state.x,
      y: state.y,
      vx,
      vy: state.vy,
    });

    if (state.y < 0) {
      return points;
    }
  }

  throw new Error(
    "No se alcanzo un punto con y negativa. Aumenta iteraciones maximas o ajusta el paso.",
  );
}

export function findImpactBracketingIndices(points: RK4Point[]): {
  previousImpactIndex: number;
  nextImpactIndex: number;
} {
  const nextImpactIndex = points.findIndex((point) => point.y < 0);
  if (nextImpactIndex <= 0) {
    throw new Error("No hay puntos suficientes para encerrar el impacto con el suelo.");
  }

  return {
    previousImpactIndex: nextImpactIndex - 1,
    nextImpactIndex,
  };
}
