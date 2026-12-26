import katex from "katex";
import "katex/dist/katex.min.css";

export function MathBlock({ latex }: { latex: string }): JSX.Element {
  const html = katex.renderToString(latex, { displayMode: true });

  return <div className="math-block" dangerouslySetInnerHTML={{ __html: html }} />;
}
