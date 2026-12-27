import { useEffect, useRef, useState } from "react";
import { CREDITS, GROUPS, LINKS, PICTURES, PROFILE, PROJECTS, picture, tinyPicture } from "@/content";
import Links from "./Links";

// Every project on one page: a wall of names, with the one you point at filling
// the room. On small screens each project simply follows the next.
export default function List() {
  const root = useRef(null);
  const timer = useRef(0);
  const [active, setActive] = useState(PROJECTS[0].id);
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
    <main className="list" ref={root} tabIndex={-1}>
      <div className="room" aria-hidden="true">
        {PROJECTS.map((p) => (
          <div key={p.id} data-active={p.id === active || undefined} style={{ backgroundImage: `url(${tinyPicture(p.id)})` }} />
        ))}
      </div>
      <h1 className="sr-only">Projects by {PROFILE.name}</h1>
      <div className="index">
        {Object.entries(GROUPS).map(([g, label]) => (
          <section key={g} className="index-group" aria-label={label}>
            {PROJECTS.filter((p) => p.group === g).map((p) => (
              <article key={p.id} className="entry" data-active={p.id === active || undefined}>
                <h2>
                  <button type="button" aria-pressed={p.id === active} onPointerEnter={() => point(p.id)} onPointerLeave={() => clearTimeout(timer.current)} onFocus={() => setActive(p.id)} onClick={() => setActive(p.id)}>
                    {p.name}
                  </button>
                </h2>
                <div className="entry-more">
                  <img src={picture(p.id)} alt={PICTURES[p.id].alt} width="1600" height="1000" loading={p.id === PROJECTS[0].id ? "eager" : "lazy"} />
                  <div className="entry-text">
                    <div>
                      <p className="entry-line">{p.line}</p>
                      <p className="entry-detail">{p.detail}</p>
                      <p className="entry-stack">{p.stack.join(", ")}</p>
                    </div>
                    <Links project={p} />
                  </div>
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>
      <section className="about">
        <div className="about-text">
          {PROFILE.about.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <ul className="contact">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                <span>{l.label}</span>
                <span>{l.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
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
