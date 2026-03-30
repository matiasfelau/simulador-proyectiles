import { SimulationInput } from "../types/simulation";

export function validateSimulationInput(input: SimulationInput): void {
  const { global, initial } = input;

  if (!Number.isInteger(global.maxIterations) || global.maxIterations <= 0) {
    throw new Error("La cantidad maxima de iteraciones debe ser un entero positivo.");
  }

  if (!Number.isInteger(global.decimalPrecision) || global.decimalPrecision < 0 || global.decimalPrecision > 12) {
    throw new Error("La precision decimal debe ser un entero entre 0 y 12.");
  }

  if (global.tolerance <= 0) {
    throw new Error("La tolerancia al error debe ser positiva.");
  }

  if (global.step <= 0) {
    throw new Error("El paso debe ser positivo.");
  }

  if (initial.initialVelocity <= 0) {
    throw new Error("La velocidad inicial debe ser positiva.");
  }

  if (initial.launchAngleDeg <= 0 || initial.launchAngleDeg >= 90) {
    throw new Error("El angulo de lanzamiento debe estar entre 0 y 90 grados (exclusivo).");
  }

  if (initial.gravity <= 0) {
    throw new Error("La gravedad debe ser positiva.");
  }
}
