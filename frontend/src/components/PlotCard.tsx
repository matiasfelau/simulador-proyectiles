import { useEffect, useRef } from "react";
import Plotly from "plotly.js-basic-dist-min";

interface PlotCardProps {
  title: string;
  data: Plotly.Data[];
  layout?: Partial<Plotly.Layout>;
}

const BASE_LAYOUT: Partial<Plotly.Layout> = {
  autosize: true,
  height: 360,
  paper_bgcolor: "#f8fbff",
  plot_bgcolor: "#f8fbff",
  margin: { t: 20, r: 20, l: 48, b: 48 },
  font: { family: "'Source Sans 3', sans-serif", color: "#1f2e3a" },
  uirevision: "plot-stable",
};

export function PlotCard({ title, data, layout }: PlotCardProps): JSX.Element {
  const plotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void Plotly.react(plotRef.current!, data, { ...BASE_LAYOUT, ...layout }, {
      displaylogo: false,
      responsive: true,
      scrollZoom: false,
    });
  }, [data, layout]);

  useEffect(() => {
    const element = plotRef.current!;
    return () => Plotly.purge(element);
  }, []);

  return (
    <div className="plot-card">
      <h3>{title}</h3>
      <div className="plot-frame" ref={plotRef} />
    </div>
  );
}
