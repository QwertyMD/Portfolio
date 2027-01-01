import { useEffect, useRef, useState } from "react";
import { CREDITS, GROUPS, PICTURES, PROFILE, PROJECTS, picture, tinyPicture } from "@/content";
import Arrow from "./Arrow";
import Links from "./Links";

// Every project on one page: a wall of names, with the one you point at filling
// the room. On small screens each project simply follows the next.
export default function List({ initial, available }) {
  const root = useRef(null);
  const timer = useRef(0);
  const [active, setActive] = useState(initial || PROJECTS[0].id);

  function move(e) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    const buttons = [...root.current.querySelectorAll("h2 button")];
    if (!buttons[0].offsetWidth) return;
    e.preventDefault();
    clearTimeout(timer.current);
    const current = PROJECTS.findIndex((p) => p.id === active);
    const delta = e.key === "ArrowUp" ? -1 : 1;
    buttons[(current + delta + buttons.length) % buttons.length].focus();
  }

  useEffect(() => {
    root.current?.focus();
    return () => clearTimeout(timer.current);
  }, []);
  // A short pause, so crossing other names on the way to a button changes nothing.
  const point = (id) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(id), 110);
  };
  return (
    <main className="list" ref={root} tabIndex={-1} onKeyDown={move}>
      <div className="room" aria-hidden="true">
        {PROJECTS.map((p) => (
          <div key={p.id} data-active={p.id === active || undefined} style={{ backgroundImage: `url(${tinyPicture(p.id)})` }} />
        ))}
      </div>
      <h1 className="sr-only">Projects by {PROFILE.name}</h1>
      <div className="index">
        <div className="index-top micro">
          <span>Project index / {String(PROJECTS.length).padStart(2, "0")}</span>
          {available && <a href="#/space">Galaxy map <Arrow diagonal /></a>}
        </div>
        {Object.entries(GROUPS).map(([g, label]) => (
          <section key={g} className="index-group" aria-label={label}>
            {PROJECTS.filter((p) => p.group === g).map((p) => (
              <article key={p.id} className="entry" data-active={p.id === active || undefined}>
                <h2>
                  <button
                    type="button"
                    aria-pressed={p.id === active}
                    onPointerEnter={() => point(p.id)}
                    onPointerLeave={() => clearTimeout(timer.current)}
                    onFocus={() => setActive(p.id)}
                    onClick={() => setActive(p.id)}
                  >
                    <span className="micro">{String(PROJECTS.indexOf(p) + 1).padStart(2, "0")}</span>{p.name}
                  </button>
                  <span className="mobile-title"><span className="micro">{String(PROJECTS.indexOf(p) + 1).padStart(2, "0")}</span>{p.name}</span>
                </h2>
                <div className="entry-more">
                  <img src={picture(p.id)} alt={PICTURES[p.id].alt} width="1600" height="1000" loading={p.id === PROJECTS[0].id ? "eager" : "lazy"} />
                  <div className="entry-text">
                    <div>
                      <p className="entry-line">{p.line}</p>
                      <p className="entry-stack">{p.stack.join(", ")}</p>
                    </div>
                    <div className="entry-actions">
                      <Links project={p} />
                      {available && <a className="visit" href={`#/space/${p.id}`}>Visit {p.planet} <Arrow diagonal /></a>}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>
      <footer className="credits">
        <ul>
          {CREDITS.map(([what, who, url]) => (
            <li key={what}>
              {what}:{" "}
              <a href={url} target="_blank" rel="noreferrer">
                {who}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </main>
  );
}
