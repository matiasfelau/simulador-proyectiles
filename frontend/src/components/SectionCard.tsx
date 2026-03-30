import { PropsWithChildren } from "react";

interface SectionCardProps extends PropsWithChildren {
  title: string;
  description?: string;
}

export function SectionCard({ title, description, children }: SectionCardProps): JSX.Element {
  return (
    <section className="section-card reveal">
      <header className="section-header">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </header>
      <div className="section-content">{children}</div>
    </section>
  );
}
