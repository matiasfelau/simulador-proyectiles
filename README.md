# Simulador de proyectiles

Simulación paso a paso de un tiro oblicuo en la que cada resultado sale de un método numérico distinto, sin usar las fórmulas cerradas del movimiento. Todo el cálculo corre en el navegador.

> **In English:** a browser-based projectile motion simulator where every result comes from a different numerical method: fourth-order Runge-Kutta, Lagrange interpolation, bisection, central finite differences and Simpson's 3/8 rule. React, TypeScript and Vite, with tests that compare the output against the analytical solution.

![Animación del proyectil desde el origen hasta el impacto](docs/animacion.png)

## Cómo funciona

La simulación avanza por etapas y cada una usa lo que dejó la anterior:

| Etapa | Método | Resultado |
|---|---|---|
| Puntos de la trayectoria | Runge-Kutta 4 sobre x' = vₓ, y' = v_y, v_y' = −g | Tabla de puntos hasta cruzar el suelo |
| Curva continua | Interpolación de Lagrange con cuatro nodos | Polinomio y(x) |
| Distancia de impacto | Bisección entre el último punto sobre el suelo y el primero por debajo | Raíz de y(x) |
| Velocidad vertical de impacto | Diferencia finita central | y'(x) · vₓ en el impacto |
| Distancia recorrida | Simpson 3/8 compuesto | Longitud de arco de la trayectoria |

![Curva interpolada y sus nodos](docs/interpolacion.png)

Se pueden cambiar la velocidad, el ángulo y la gravedad, y también el paso, la tolerancia, la precisión y el máximo de iteraciones. El modelo no tiene en cuenta el rozamiento del aire y supone que el proyectil sale y cae a la misma altura.

## Cómo correrlo

Con Docker:

```bash
docker compose up --build
```

y entrar a <http://localhost:8080>.

Para desarrollo, con Node.js 22:

```bash
cd frontend
npm ci
npm run dev
```

## Pruebas

```bash
npm test
```

Comparan el alcance, la velocidad de impacto y la longitud de arco con la solución analítica para varios ángulos y gravedades, incluido el caso en que el impacto cae justo sobre un paso de la malla.

## Estructura

```
frontend/src/
├── App.tsx                         formulario y etapas de la simulación
├── components/                     tabla, gráfico, fórmula y tarjeta
└── services/
    ├── simulationPipeline.ts       encadena los métodos
    ├── validation.ts               rangos de los parámetros
    └── numerical/                  un archivo por método
```

Proyecto individual de 2026 para Ingeniería en Informática, UADE.
