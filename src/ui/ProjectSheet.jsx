import { useState } from "react";
import { GROUPS, PICTURES, picture, projectIndex } from "@/content";
import Links from "./Links";

const Chevron = ({ flip }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function ProjectSheet({ project, onStep }) {
  // Keep the last project around so it can animate out.
  const [shown, setShown] = useState(project);
  if (project && project !== shown) setShown(project);
  if (!shown) return null;
  const p = shown;
  return (
    <article className="sheet" data-open={project ? "" : undefined} inert={!project || undefined} aria-live="polite">
      <div className="sheet-body" key={p.id}>
        <img className="sheet-image" src={picture(p.id)} alt={PICTURES[p.id].alt} width="1600" height="1000" />
        <p className="micro sheet-location">{String(projectIndex(p.id) + 1).padStart(2, "0")} / {GROUPS[p.group]} · {p.planet}</p>
        <h2 className="sheet-title">{p.name}</h2>
        <p className="sheet-line">{p.line}</p>
        <p className="sheet-stack">{p.stack.join(", ")}</p>
      </div>
      <div className="sheet-foot">
        <Links project={p} />
        <div className="sheet-step">
          <button type="button" aria-label="Previous project" onClick={() => onStep(-1)}>
            <Chevron flip />
          </button>
          <button type="button" aria-label="Next project" onClick={() => onStep(1)}>
            <Chevron />
          </button>
        </div>
      </div>
    </article>
  );
}
