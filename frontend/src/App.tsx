import { useEffect, useMemo, useState } from "react";
import { BlockMath } from "react-katex";
import { DataTable } from "./components/DataTable";
import { PlotCard } from "./components/PlotCard";
import { SectionCard } from "./components/SectionCard";
import { runSimulation } from "./services/simulationPipeline";
import { SimulationInput, SimulationResult } from "./types/simulation";

const DEFAULT_INPUT: SimulationInput = {
  global: {
    maxIterations: 60,
    decimalPrecision: 6,
    tolerance: 1e-6,
    step: 0.1,
  },
  initial: {
    initialVelocity: 40,
    launchAngleDeg: 40,
    gravity: 9.81,
  },
};

function clampPrecision(value: number): number {
  return Math.max(0, Math.min(12, Math.round(value)));
}

function formatWithPrecision(value: number, precision: number): string {
  return value.toFixed(clampPrecision(precision));
}

function buildInterpolatedCurve(result: SimulationResult): Array<{ x: number; y: number }> {
  const start = result.lagrange.nodes[0].x;
  const end = result.lagrange.nodes[result.lagrange.nodes.length - 1].x;
  const samples = 150;
  const curve: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < samples; i += 1) {
    const ratio = i / (samples - 1);
    const x = start + (end - start) * ratio;
    curve.push({ x, y: result.lagrange.evaluate(x) });
  }

  return curve;
}

export default function App(): JSX.Element {
  const [input, setInput] = useState<SimulationInput>(DEFAULT_INPUT);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [currentStep, setCurrentStep] = useState<0 | 1 | 2 | 3>(0);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [animationIndex, setAnimationIndex] = useState<number>(0);
  const [animationRunId, setAnimationRunId] = useState<number>(0);

  const interpolatedCurve = useMemo(
    () => (simulationResult ? buildInterpolatedCurve(simulationResult) : []),
    [simulationResult],
  );

  useEffect(() => {
    if (!simulationResult || currentStep < 3) {
      return;
    }

    setAnimationIndex(0);
    const path = simulationResult.modelAnimationPath;

    const timer = window.setInterval(() => {
      setAnimationIndex((previous) => {
        if (previous >= path.length - 1) {
          window.clearInterval(timer);
          return previous;
        }
        return previous + 1;
      });
    }, 35);

    return () => {
      window.clearInterval(timer);
    };
  }, [simulationResult, currentStep, animationRunId]);

  const decimalPrecision = input.global.decimalPrecision;

  const updateGlobal = (key: keyof SimulationInput["global"], value: number): void => {
    setInput((previous) => ({
      ...previous,
      global: {
        ...previous.global,
        [key]: key === "decimalPrecision" ? clampPrecision(value) : value,
      },
    }));
  };

  const updateInitial = (key: keyof SimulationInput["initial"], value: number): void => {
    setInput((previous) => ({
      ...previous,
      initial: {
        ...previous.initial,
        [key]: value,
      },
    }));
  };

  const handleStartSimulation = (): void => {
    try {
      const result = runSimulation(input);
      setSimulationResult(result);
      setCurrentStep(1);
      setErrorMessage("");
      setAnimationIndex(0);
    } catch (error) {
      setSimulationResult(null);
      setCurrentStep(0);
      setAnimationIndex(0);
      setErrorMessage(error instanceof Error ? error.message : "Error inesperado al simular.");
    }
  };

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="hero-kicker">Proyecto academico de metodos numericos</p>
        <h1>Simulador de movimiento de proyectil en 2D</h1>
        <p>
          Flujo guiado: Runge-Kutta 4, interpolacion de Lagrange, biseccion para el impacto y
          diferencia finita central para velocidad vertical de impacto.
        </p>
      </header>

      <SectionCard title="Parametros globales y condiciones iniciales">
        <div className="form-grid">
          <div className="field-group">
            <h3>Parametros globales</h3>
            <label>
              Cantidad maxima de iteraciones [iter]
              <input
                type="number"
                min={1}
                step={1}
                value={input.global.maxIterations}
                onChange={(event) => updateGlobal("maxIterations", Number(event.target.value))}
              />
            </label>
            <label>
              Precision decimal [digitos]
              <input
                type="number"
                min={0}
                max={12}
                step={1}
                value={input.global.decimalPrecision}
                onChange={(event) => updateGlobal("decimalPrecision", Number(event.target.value))}
              />
            </label>
            <label>
              Tolerancia al error [adimensional]
              <input
                type="number"
                min={0.000000000001}
                step="any"
                value={input.global.tolerance}
                onChange={(event) => updateGlobal("tolerance", Number(event.target.value))}
              />
            </label>
            <label>
              Paso h [s]
              <input
                type="number"
                min={0.000001}
                step="any"
                value={input.global.step}
                onChange={(event) => updateGlobal("step", Number(event.target.value))}
              />
            </label>
          </div>

          <div className="field-group">
            <h3>Parametros iniciales</h3>
            <label>
              Velocidad inicial [m/s]
              <input
                type="number"
                min={0.000001}
                step="any"
                value={input.initial.initialVelocity}
                onChange={(event) => updateInitial("initialVelocity", Number(event.target.value))}
              />
            </label>
            <label>
              Angulo de lanzamiento [grados]
              <input
                type="number"
                min={0.000001}
                max={89.999999}
                step="any"
                value={input.initial.launchAngleDeg}
                onChange={(event) => updateInitial("launchAngleDeg", Number(event.target.value))}
              />
            </label>
            <label>
              Gravedad [m/s^2]
              <input
                type="number"
                min={0.000001}
                step="any"
                value={input.initial.gravity}
                onChange={(event) => updateInitial("gravity", Number(event.target.value))}
              />
            </label>
          </div>
        </div>

        {errorMessage ? <p className="error-banner">{errorMessage}</p> : null}

        {currentStep === 0 ? (
          <button className="primary-btn" onClick={handleStartSimulation} type="button">
            Comenzar simulacion
          </button>
        ) : null}
      </SectionCard>

      {simulationResult && currentStep >= 1 ? (
        <SectionCard
          title="Obteniendo puntos discretos..."
          description="Usando Runge Kutta 4, se buscaron puntos discretos (aproximados) pertenecientes a la curva del movimiento."
        >
          <DataTable
            wrapperClassName="scrollable-table"
            columns={[
              { key: "iteration", title: "iter", render: (row) => String(row.iteration) },
              {
                key: "x",
                title: "x",
                render: (row) => formatWithPrecision(row.x, decimalPrecision),
              },
              {
                key: "y",
                title: "y",
                render: (row) => formatWithPrecision(row.y, decimalPrecision),
              },
            ]}
            rows={simulationResult.rk4Points}
          />

          <PlotCard
            title="Puntos discretos aproximados"
            data={[
              {
                x: simulationResult.rk4Points.map((point) => point.x),
                y: simulationResult.rk4Points.map((point) => point.y),
                type: "scatter",
                mode: "markers",
                marker: { color: "#0b5fa5", size: 7 },
                name: "RK4",
              },
            ]}
            layout={{
              xaxis: { title: { text: "x [m]" } },
              yaxis: { title: { text: "y [m]" } },
            }}
          />

          {currentStep === 1 ? (
            <button className="primary-btn" type="button" onClick={() => setCurrentStep(2)}>
              Continuar simulacion
            </button>
          ) : null}
        </SectionCard>
      ) : null}

      {simulationResult && currentStep >= 2 ? (
        <SectionCard
          title="Interpolando puntos discretos..."
          description="Usando el polinomio interpolante de Lagrange, se interpolaron algunos puntos discretos obtenidos en el paso anterior para reconstruir la funcion (aproximada) de la curva."
        >
          <div className="math-block">
            <BlockMath math={simulationResult.lagrange.latexExpression} />
          </div>

          <PlotCard
            title="Curva interpolada"
            data={[
              {
                x: interpolatedCurve.map((point) => point.x),
                y: interpolatedCurve.map((point) => point.y),
                type: "scatter",
                mode: "lines",
                line: { color: "#157145", width: 3 },
                name: "Interpolacion",
              },
              {
                x: simulationResult.lagrange.nodes.map((node) => node.x),
                y: simulationResult.lagrange.nodes.map((node) => node.y),
                type: "scatter",
                mode: "markers",
                marker: { color: "#157145", size: 9 },
                name: "Nodos",
              },
            ]}
            layout={{
              xaxis: { title: { text: "x [m]" } },
              yaxis: { title: { text: "y [m]" } },
            }}
          />

          {currentStep === 2 ? (
            <button className="primary-btn" type="button" onClick={() => setCurrentStep(3)}>
              Continuar simulacion
            </button>
          ) : null}
        </SectionCard>
      ) : null}

      {simulationResult && currentStep >= 3 ? (
        <>
          <SectionCard
            title="Calculando la distancia de impacto..."
            description="Usando biseccion, se calculo la distancia (aproximada) a la que el proyectil impacta con el suelo."
          >
            <DataTable
              wrapperClassName="scrollable-table"
              columns={[
                {
                  key: "iteration",
                  title: "i",
                  render: (row) => String(row.iteration),
                },
                {
                  key: "a",
                  title: "a",
                  render: (row) => formatWithPrecision(row.a, decimalPrecision),
                },
                {
                  key: "b",
                  title: "b",
                  render: (row) => formatWithPrecision(row.b, decimalPrecision),
                },
                {
                  key: "c",
                  title: "c",
                  render: (row) => formatWithPrecision(row.c, decimalPrecision),
                },
                {
                  key: "fc",
                  title: "f(c)",
                  render: (row) => formatWithPrecision(row.fc, decimalPrecision),
                },
                {
                  key: "err",
                  title: "err",
                  render: (row) => formatWithPrecision(row.err, decimalPrecision),
                },
              ]}
              rows={simulationResult.bisection.iterations}
            />

            <PlotCard
              title="Raiz obtenida por biseccion"
              data={[
                {
                  x: [simulationResult.impactDistance],
                  y: [0],
                  type: "scatter",
                  mode: "markers",
                  marker: { color: "#e07a00", size: 12 },
                  name: "Raiz",
                },
              ]}
              layout={{
                xaxis: { title: { text: "x [m]" } },
                yaxis: { title: { text: "y" }, range: [-1, 1] },
              }}
            />
          </SectionCard>

          <SectionCard title="Modelando el movimiento...">
            <button
              className="secondary-btn"
              type="button"
              onClick={() => setAnimationRunId((previous) => previous + 1)}
            >
              Reiniciar animacion
            </button>

            <PlotCard
              title="Animacion del proyectil (origen a impacto)"
              data={[
                {
                  x: simulationResult.boundedCurve.map((point) => point.x),
                  y: simulationResult.boundedCurve.map((point) => point.y),
                  type: "scatter",
                  mode: "lines",
                  line: { color: "#2f4858", width: 3 },
                  name: "Trayectoria",
                },
                {
                  x: [simulationResult.modelAnimationPath[animationIndex]?.x ?? 0],
                  y: [simulationResult.modelAnimationPath[animationIndex]?.y ?? 0],
                  type: "scatter",
                  mode: "markers",
                  marker: { color: "#d1495b", size: 12 },
                  name: "Proyectil",
                },
              ]}
              layout={{
                xaxis: {
                  title: { text: "x [m]" },
                  range: [0, simulationResult.impactDistance * 1.02],
                },
                yaxis: {
                  title: { text: "y [m]" },
                  range: [0, Math.max(...simulationResult.boundedCurve.map((p) => p.y)) * 1.15],
                },
              }}
            />
          </SectionCard>

          <SectionCard
            title="Calculando la velocidad de impacto..."
            description="Usando diferencia finita central, se calculo la velocidad (aproximada) a la que el proyectil impacta con el suelo."
          >
            <div className="result-block">
              <p>
                Velocidad vertical de impacto: <strong>{formatWithPrecision(simulationResult.impactVerticalVelocity, decimalPrecision)} m/s</strong>
              </p>
            </div>
          </SectionCard>

          <SectionCard
            title="Calculando la distancia de vuelo.."
            description="Usando Simpson 3/8, se calculo la distancia de vuelo"
          >
            <div className="result-block">
              <p>
                Distancia de vuelo: <strong>{formatWithPrecision(simulationResult.flightDistance, decimalPrecision)} m</strong>
              </p>
            </div>
          </SectionCard>
        </>
      ) : null}
    </main>
  );
}
