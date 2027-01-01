import { useSyncExternalStore } from "react";
import { PROJECTS, WORLDS } from "@/content";

// #/                    opening screen
// #/list                every project on one page
// #/space               a world
// #/space/chat-app      a project inside a world

let cache = { hash: null, route: null };

function parse() {
  const hash = location.hash;
  if (cache.hash === hash) return cache.route;
  const [a = "", b = ""] = hash.replace(/^#\/?/, "").split("/");
  let route = { world: "home", project: null, list: false };
  if (a === "list") route = { world: null, project: null, list: true };
  else if (a === "contact") route = { world: null, project: null, contact: true };
  else if (WORLDS.some((w) => w.id === a)) {
    route = { world: a, project: PROJECTS.some((p) => p.id === b) ? b : null, list: false };
  }
  cache = { hash, route };
  return route;
}

const subscribe = (fn) => {
  addEventListener("hashchange", fn);
  return () => removeEventListener("hashchange", fn);
};

export const useRoute = () => useSyncExternalStore(subscribe, parse);

export const href = (world, project) => (project ? `#/${world}/${project}` : world && world !== "home" ? `#/${world}` : "#/");

export function go(world, project, { replace = false } = {}) {
  const next = href(world, project);
  if (location.hash === next || (next === "#/" && !location.hash)) return;
  if (replace) {
    history.replaceState(null, "", next);
    dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    location.hash = next;
  }
}
