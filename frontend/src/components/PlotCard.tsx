import { useEffect, useRef, useState } from "react";
import Plot from "react-plotly.js";

interface PlotCardProps {
  title: string;
  data: Plotly.Data[];
  layout?: Partial<Plotly.Layout>;
  config?: Partial<Plotly.Config>;
}

export function PlotCard({ title, data, layout, config }: PlotCardProps): JSX.Element {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [frameWidth, setFrameWidth] = useState<number>(0);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) {
      return;
    }

    const updateWidth = (): void => {
      const nextWidth = Math.floor(element.clientWidth);
      setFrameWidth((previous) => (previous !== nextWidth ? nextWidth : previous));
    };

    updateWidth();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => {
        updateWidth();
      });

      observer.observe(element);

      return () => {
        observer.disconnect();
      };
    }

    window.addEventListener("resize", updateWidth);
    return () => {
      window.removeEventListener("resize", updateWidth);
    };
  }, []);

  return (
    <div className="plot-card">
      <h3>{title}</h3>
      <div className="plot-frame" ref={frameRef}>
        <Plot
          data={data}
          layout={{
            autosize: false,
            width: frameWidth > 0 ? frameWidth : undefined,
            height: 360,
            paper_bgcolor: "#f8fbff",
            plot_bgcolor: "#f8fbff",
            margin: { t: 20, r: 20, l: 48, b: 48 },
            font: { family: "'Source Sans 3', sans-serif", color: "#1f2e3a" },
            uirevision: "plot-stable",
            ...layout,
          }}
          config={{
            displaylogo: false,
            responsive: true,
            scrollZoom: false,
            ...config,
          }}
          style={{ width: "100%", height: "360px" }}
          useResizeHandler={false}
        />
      </div>
    </div>
  );
}
