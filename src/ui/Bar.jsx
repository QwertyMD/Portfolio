import { useLayoutEffect, useRef } from "react";
import { PROFILE } from "@/content";
import { href } from "@/app/useRoute";

const stops = [["home", "Home"], ["list", "Projects"], ["contact", "Contact"]];

// The one piece of interface that stays put while everything around it changes.
export default function Bar({ page, sound, onSound }) {
  const stopsRef = useRef(null);
  const previous = useRef(page);
  useLayoutEffect(() => {
    const dot = stopsRef.current.querySelector("[aria-current] i");
    const from = stopsRef.current.querySelector(`[data-stop="${previous.current}"] i`);
    previous.current = page;
    if (!dot || !from || dot === from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dx = from.getBoundingClientRect().left - dot.getBoundingClientRect().left;
    dot.animate?.([
      { translate: `${dx}px 0` },
      { translate: `${dx * .45}px -13px` },
      { translate: "0 0" },
    ], { duration: 460, easing: "cubic-bezier(.24,.68,.26,1)" });
  }, [page]);
  return (
    <nav className="bar" aria-label="Site">
      <a className="brand" href={href("home")} aria-label={`${PROFILE.name} home`}>
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width="56" height="34" />
      </a>
      <div className="stops" ref={stopsRef}>
        {stops.map(([id, label]) => (
          <a key={id} data-stop={id} href={href(id)} aria-current={page === id ? "page" : undefined}>
            <i aria-hidden="true" />{label}
          </a>
        ))}
      </div>
      <button type="button" className="sound" aria-label="Sound" aria-pressed={sound}
        onClick={(e) => {
          onSound();
          // After a mouse click the space bar belongs to the world again.
          if (e.detail) e.currentTarget.blur();
        }}>
        <span className="sound-bars" aria-hidden="true">
          {[7, 14, 20, 11, 16, 9, 5].map((h) => <i key={h} style={{ height: h }} />)}
        </span>
        <span>Sound {sound ? "on" : "off"}</span>
      </button>
    </nav>
  );
}
