import { SimulationInput, SimulationResult } from "../types/simulation";
import { validateSimulationInput } from "./validation";
import {
  computeTrajectoryRK4,
  findImpactBracketingIndices,
} from "./numerical/rk4";
import { interpolateLagrange, selectLagrangeNodes } from "./numerical/lagrange";
import { solveByBisection } from "./numerical/bisection";
import { centralDifference } from "./numerical/finiteDifference";

function sampleInterpolatedCurve(
  evaluate: (x: number) => number,
  start: number,
  end: number,
  samples: number,
): Array<{ x: number; y: number }> {
  const result: Array<{ x: number; y: number }> = [];

  if (samples < 2) {
    return [
      { x: start, y: evaluate(start) },
      { x: end, y: evaluate(end) },
    ];
  }

  for (let i = 0; i < samples; i += 1) {
    const ratio = i / (samples - 1);
    const x = start + (end - start) * ratio;
    result.push({ x, y: evaluate(x) });
  }

  return result;
}

export function runSimulation(input: SimulationInput): SimulationResult {
  validateSimulationInput(input);

  const rk4Points = computeTrajectoryRK4({
    initialVelocity: input.initial.initialVelocity,
    launchAngleDeg: input.initial.launchAngleDeg,
    gravity: input.initial.gravity,
    step: input.global.step,
    maxIterations: input.global.maxIterations,
  });

  const { previousImpactIndex, nextImpactIndex } = findImpactBracketingIndices(rk4Points);

  const nodes = selectLagrangeNodes(rk4Points, previousImpactIndex, nextImpactIndex);
  const lagrange = interpolateLagrange(nodes);

  const beforeImpactNode = nodes[2];
  const afterImpactNode = nodes[3];

  const bisection = solveByBisection({
    f: lagrange.evaluate,
    a: beforeImpactNode.x,
    b: afterImpactNode.x,
    tolerance: input.global.tolerance,
    maxIterations: input.global.maxIterations,
  });

  const impactDistance = bisection.root;

  const startX = 0;
  const boundedCurve = sampleInterpolatedCurve(lagrange.evaluate, startX, impactDistance, 140);

  const projectileVx = rk4Points[0].vx;
  const adaptiveH = Math.max(Math.min(input.global.step * projectileVx * 0.5, impactDistance / 50), 1e-4);
  const correctedH = impactDistance - adaptiveH <= 0 ? impactDistance / 2 : adaptiveH;

  const impactSlope = centralDifference({
    f: lagrange.evaluate,
    x: impactDistance,
    h: correctedH,
  });

  const impactVerticalVelocity = impactSlope * projectileVx;

  return {
    rk4Points,
    lagrange,
    bisection,
    impactDistance,
    impactVerticalVelocity,
    impactSlope,
    boundedCurve,
    modelAnimationPath: boundedCurve,
  };
}
