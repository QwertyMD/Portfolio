import { useCallback, useEffect, useRef, useState } from "react";
import { PROFILE, PROJECTS, WORLDS, projectIndex } from "@/content";
import { go, useRoute } from "./useRoute";
import Bar from "@/ui/Bar";
import List from "@/ui/List";
import ProjectSheet from "@/ui/ProjectSheet";
import TouchKeys from "@/ui/TouchKeys";

const hasWebGL = (() => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
})();

export default function App() {
  const route = useRoute();
  const canvas = useRef(null);
  const hud = useRef(null);
  const stage = useRef(null);
  const [live, setLive] = useState(null); // world on screen right now
  const [busy, setBusy] = useState(true); // between worlds
  const [arrived, setArrived] = useState(null); // project the visitor has reached
  const [sound, setSound] = useState(false);
  const [cloud, setCloud] = useState(false); // passing through cloud, not dark
  const [last, setLast] = useState("home"); // where the list goes back to
  const wanted = useRef(route);

  if (route.world && route.world !== last) setLast(route.world);
  const world = route.world ?? last;
  const listOpen = route.list || !hasWebGL;

  useEffect(() => {
    wanted.current = route;
  }, [route]);

  useEffect(() => {
    if (!hasWebGL) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let made;
    let cancelled = false;
    import("@/engine/stage").then(({ Stage }) => {
      if (cancelled) return;
      made = new Stage(canvas.current, hud.current, {
        reduced,
        onEvent(e) {
          if (e.type === "leaving") {
            setBusy(true);
            setCloud(e.cloud);
            setArrived(null);
          }
          if (e.type === "world") {
            setLive(e.id);
            setBusy(false);
          }
          if (e.type === "sound") made?.sound.fx(e.name);
          // The world reports where the visitor went; the address bar follows.
          if (e.type === "arrive") {
            setArrived(PROJECTS[e.index].id);
            if (made.worldId) go(made.worldId, PROJECTS[e.index].id);
          }
          if (e.type === "depart") {
            setArrived(null);
            if (made.worldId) go(made.worldId);
          }
        },
      });
      stage.current = made;
      if (import.meta.env.DEV) window.__stage = made;
      const { world: id, project, list } = wanted.current;
      made.paused = list;
      if (id) made.show(id, projectIndex(project));
    });
    const away = () => made?.sound.hush(document.hidden);
    document.addEventListener("visibilitychange", away);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", away);
      made?.dispose();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    if (!stage.current || !route.world) return;
    stage.current.show(route.world, projectIndex(route.project));
  }, [route.world, route.project]);

  useEffect(() => {
    if (!stage.current) return;
    stage.current.input.enabled = !listOpen;
    stage.current.paused = listOpen;
  }, [listOpen, live]);

  const step = useCallback(
    (d) => {
      if (!world || world === "home") return;
      const i = projectIndex(route.project);
      const next = i < 0 ? (d > 0 ? 0 : PROJECTS.length - 1) : (i + d + PROJECTS.length) % PROJECTS.length;
      go(world, PROJECTS[next].id);
    },
    [world, route.project],
  );

  const closeList = useCallback(() => go(last), [last]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        if (listOpen) closeList();
        else if (route.project) go(world);
        else go("home");
      }
      if (listOpen) return;
      const w = WORLDS.find((x) => x.key === e.key);
      if (w) go(w.id);
      if (e.key === "]" || e.key === "e") step(1);
      if (e.key === "[" || e.key === "q") step(-1);
      if (e.key === "l") location.hash = "#/list";
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [listOpen, closeList, route.project, world, step]);

  const project = PROJECTS[projectIndex(route.project)] ?? null;

  useEffect(() => {
    const w = WORLDS.find((x) => x.id === route.world);
    document.title = [project?.name, w?.name, PROFILE.name].filter(Boolean).slice(0, 2).join(", ") + (w ? "" : ", frontend developer");
  }, [project, route.world]);

  const showSheet = !busy && live === world && project && arrived === project.id && !listOpen;

  return (
    <div className="app" data-world={live ?? world} data-busy={busy || undefined} data-cloud={(busy && cloud) || undefined} data-project={showSheet ? "" : undefined} data-list={listOpen || undefined}>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <div ref={hud} className="hud" inert={listOpen || undefined} />
      {busy && !listOpen && (
        <p className="sr-only" role="status">
          Loading
        </p>
      )}
      {world === "home" && !listOpen && (
        <h1 className="sr-only">
          {PROFILE.name}, {PROFILE.role.toLowerCase()} from {PROFILE.place}
        </h1>
      )}
      {live && live !== "home" && !listOpen && <ProjectSheet project={showSheet ? project : null} onStep={step} />}
      {live === "space" && !busy && !listOpen && !project && <TouchKeys stage={stage} />}
      {listOpen && <List />}
      <Bar world={world} list={listOpen} sound={sound} onSound={hasWebGL ? () => setSound(stage.current?.sound.toggle() ?? false) : null} />
    </div>
  );
}
