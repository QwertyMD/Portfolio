import { useEffect, useRef, useState } from "react";
import { PROFILE, PROJECTS } from "@/content";
import { rng } from "@/engine/math";
import { FIRST, later } from "@/engine/net";
import Arrow from "./Arrow";
import Clock from "./Clock";

const base = import.meta.env.BASE_URL;
const stars = rng(482);
const points = Array.from({ length: 720 }, () => [stars(), stars(), stars(), stars()]);

function Sky({ available }) {
  const [destination] = useState(() => PROJECTS[Math.floor(Math.random() * PROJECTS.length)]);
  const field = useRef(null);
  useEffect(() => {
    const canvas = field.current;
    const draw = () => {
      const k = Math.min(2, devicePixelRatio);
      const w = canvas.width = Math.round(canvas.clientWidth * k);
      const h = canvas.height = Math.round(canvas.clientHeight * k);
      const ctx = canvas.getContext("2d");
      for (const [x, y, size, light] of points) {
        ctx.fillStyle = `rgba(222,232,255,${.12 + light ** 3 * .82})`;
        ctx.beginPath();
        ctx.arc(x * w, y * h, (.36 + size ** 4 * .84) * k, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    draw();
    addEventListener("resize", draw);
    return () => removeEventListener("resize", draw);
  }, []);

  return (
    <div className="sky">
      <div className="earth">
        <img src={`${base}space/orbit.webp`} alt="" fetchPriority="high" />
        <i className="dawn" />
        <a className="pin" href="#/contact" aria-label={`Contact Aaryan in ${PROFILE.place}`}>
          <i />{PROFILE.place}
        </a>
      </div>
      <canvas ref={field} aria-hidden="true" />
      <i className="meteor" /><i className="meteor second" />
      <svg className="trajectory" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-100 862 Q340 240 1100 132" />
      </svg>
      {available && (
        <a href={`#/space/${destination.id}`} className="satellite" aria-label="Fly to a random project">
          <img src={`${base}space/satellite.svg`} alt="" />
          <span className="micro">Random project</span>
        </a>
      )}
      <i className="glint" /><i className="glint small" />
      <a className="moon" href={available ? "#/space/this-site" : "#/list"} aria-label="This Site, a project on the Moon">
        <img src={`${base}space/moon.webp`} alt="" />
        <span className="micro">This Site</span>
      </a>
    </div>
  );
}

export default function Home({ available }) {
  const root = useRef(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const el = root.current;
    const move = (e) => {
      el.style.setProperty("--x", (e.clientX / innerWidth - .5).toFixed(3));
      el.style.setProperty("--y", (e.clientY / innerHeight - .5).toFixed(3));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // What the door leads to, once this screen has had its share of the line.
  const prepare = () => {
    if (!available || navigator.connection?.saveData) return;
    later(FIRST.space);
    void import("@/engine/stage");
  };

  return (
    <main className="home" ref={root}>
      <Sky available={available} />
      <section className="hero">
        <p className="micro role">{PROFILE.role}</p>
        <h1>{PROFILE.name}</h1>
        {/* The whole screen is a link into Space, so it works from keyboard and screen readers.
            Keep a dedicated link now that the Moon and the location have their own destinations. */}
        <a className="launch" href={available ? "#/space" : "#/list"} onPointerEnter={prepare} onFocus={prepare}>
          <svg width="25" height="25" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <circle cx="14" cy="14" r="9.3" />
            <path d="M5 15C-8 28 8 24 19 16 30 8 29 3 19 7" strokeLinecap="round" />
          </svg>
          {available ? "Explore space" : "View projects"}<Arrow />
        </a>
      </section>
      <footer className="home-foot">
        <Clock />
        <a className="deck" href="#/list">
          <span className="prints" aria-hidden="true">
            {["winboat", "ridge", "stream-site"].map((id) => <img key={id} alt="" src={`${base}projects/deck/${id}.webp`} />)}
          </span>
          Project index<sup>{String(PROJECTS.length).padStart(2, "0")}</sup>
          <Arrow diagonal />
        </a>
      </footer>
    </main>
  );
}
