import { useCallback, useEffect, useRef, useState } from "react";
import { PROFILE, PROJECTS, projectIndex } from "@/content";
import { Sound } from "@/engine/sound";
import { go, useRoute } from "./useRoute";
import Bar from "@/ui/Bar";
import Home from "@/ui/Home";
import List from "@/ui/List";
import Contact from "@/ui/Contact";
import ProjectSheet from "@/ui/ProjectSheet";
import TouchKeys from "@/ui/TouchKeys";

function supportsFlight() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export default function App() {
  const route = useRoute();
  const canvas = useRef(null);
  const hud = useRef(null);
  const stage = useRef(null);
  const [audio] = useState(() => new Sound());
  const [sound, setSound] = useState(false);
  const [available, setAvailable] = useState(supportsFlight);
  const [live, setLive] = useState(null); // world on screen right now
  const [busy, setBusy] = useState(true); // between worlds
  const [arrived, setArrived] = useState(null); // project the visitor has reached
  const [last, setLast] = useState({ world: "home" }); // where the list goes back to
  const wanted = useRef(route);
  const { world, project, list, contact } = route;
  const flying = world === "space" && available;
  const keepFlight = available && (world ?? last.world) === "space";
  const listOpen = list || (world === "space" && !available);

  if (world && last !== route) setLast(route);

  useEffect(() => {
    wanted.current = route;
    if (stage.current) {
      if (!flying) {
        stage.current.input.keys.clear();
        stage.current.input.down = false;
        stage.current.input.endFrame();
      }
      stage.current.input.enabled = flying;
      stage.current.paused = !flying;
      if (flying) {
        const stageNow = stage.current;
        stageNow.show("space", projectIndex(project)).catch(() => {
          if (stage.current === stageNow) setAvailable(false);
        });
      }
    }
  }, [route, flying, project]);

  useEffect(() => {
    const away = () => audio.hush(document.hidden);
    document.addEventListener("visibilitychange", away);
    return () => {
      document.removeEventListener("visibilitychange", away);
      audio.dispose();
    };
  }, [audio]);

  useEffect(() => {
    audio.play(flying ? "space" : "home");
  }, [audio, flying]);

  useEffect(() => {
    if (!keepFlight) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    const fallback = () => {
      if (!cancelled) setAvailable(false);
    };
    const el = canvas.current;
    el.addEventListener("webglcontextlost", fallback);
    import("@/engine/stage").then(({ Stage }) => {
      if (cancelled) return;
      const made = new Stage(el, hud.current, {
        reduced, sound: audio,
        onEvent(e) {
          if (cancelled) return;
          if (e.type === "leaving") {
            setBusy(true);
            setArrived(null);
          }
          if (e.type === "world") {
            setLive(e.id);
            setBusy(false);
          }
          // The world reports where the visitor went; the address bar follows.
          if (e.type === "arrive") {
            setArrived(PROJECTS[e.index].id);
            if (made.worldId && wanted.current.world) go(made.worldId, PROJECTS[e.index].id);
          }
          if (e.type === "depart") {
            setArrived(null);
            if (made.worldId && wanted.current.world) go(made.worldId);
          }
        },
      });
      stage.current = made;
      if (import.meta.env.DEV) window.__stage = made;
      made.paused = !wanted.current.world;
      made.input.enabled = !made.paused;
      return made.show("space", projectIndex(wanted.current.project));
    }).catch((error) => {
      console.error("Unable to start flight", error);
      fallback();
    });
    return () => {
      cancelled = true;
      el.removeEventListener("webglcontextlost", fallback);
      stage.current?.dispose();
      stage.current = null;
      setLive(null);
      setBusy(true);
      setArrived(null);
    };
  }, [keepFlight, audio]);

  const step = useCallback((d) => {
    if (!flying) return;
    const i = projectIndex(project);
    const next = i < 0 ? (d > 0 ? 0 : PROJECTS.length - 1) : (i + d + PROJECTS.length) % PROJECTS.length;
    go("space", PROJECTS[next].id);
  }, [flying, project]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key === "Escape") {
        if ((list || contact) && last.world === "space" && available) go(last.world, last.project);
        else if (flying && project) go("space");
        else go("home");
      }
      if (e.key === "1" && available) go("space");
      if (e.key === "]" || e.key === "e") step(1);
      if (e.key === "[" || e.key === "q") step(-1);
      if (e.key === "l") go("list");
      if (e.key === "c") go("contact");
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [list, contact, last, available, flying, project, step]);

  const item = PROJECTS[projectIndex(project)];
  const page = listOpen ? "list" : contact ? "contact" : world;
  useEffect(() => {
    const section = { list: "Projects", contact: "Contact", space: item?.name || "Space" }[page];
    document.title = section ? `${section} · ${PROFILE.name}` : `${PROFILE.name}, frontend developer`;
  }, [item, page]);

  const showSheet = flying && !busy && live === world && item && arrived === item.id;

  return (
    <div className="app" data-world={page} data-busy={flying && busy || undefined} data-project={showSheet ? "" : undefined} data-list={!flying || undefined}>
      <Bar page={page} sound={sound} onSound={() => setSound(audio.toggle())} />
      {page === "home" && <Home available={available} />}
      {keepFlight && <>
        <canvas ref={canvas} className="stage" aria-hidden="true" />
        <div ref={hud} className="hud" inert={!flying || busy || undefined} />
      </>}
      {busy && flying && <p className="loading micro" role="status">Loading space</p>}
      {flying && live && <ProjectSheet project={showSheet ? item : null} onStep={step} />}
      {flying && !busy && !project && <TouchKeys stage={stage} />}
      {listOpen && <List available={available} initial={project || last.project} />}
      {contact && <Contact />}
    </div>
  );
}
