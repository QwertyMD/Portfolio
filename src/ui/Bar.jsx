import { PROFILE } from "@/content";
import { href } from "@/app/useRoute";

// The one piece of interface that stays put while everything around it changes.
export default function Bar({ world, list, sound, onSound }) {
  const inside = list || world !== "home";
  return (
    <nav className="bar" aria-label="Site">
      {inside && (
        <a className="bar-name" href={href("home")}>
          {PROFILE.name}
        </a>
      )}
      <div className="bar-links">
        {onSound && (
          <button
            type="button"
            className="sound"
            aria-pressed={sound}
            onClick={(e) => {
              onSound();
              // After a mouse click the space bar belongs to the world again.
              if (e.detail) e.currentTarget.blur();
            }}
          >
            Sound
            <span className="sound-bars" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </button>
        )}
        <a href="#/list" aria-current={list ? "page" : undefined}>
          {inside ? "Projects" : "All projects"}
        </a>
      </div>
    </nav>
  );
}
