// Fetching, in order of need. Every big picture comes twice: a small copy the
// world opens with, then the full one, which `assets.js` slips in behind it.
// Kept apart from three.js so that it can start before that has arrived.

const url = (path) => `${import.meta.env.BASE_URL}${path}`;
export const smallOf = (path) => (path.endsWith(".avif") ? path.replace("/", "/small/") : path);

const kept = new Map();
let urgent = 0;
let active = 0;
const line = [];
const spare = [];

// Files are kept for the visit, so going back somewhere costs nothing.
function get(path, priority) {
  if (!kept.has(path)) {
    const file = fetch(url(path), { priority }).then((r) => {
      if (!r.ok) throw new Error(`${r.status} for ${path}`);
      return r.blob();
    });
    file.catch(() => kept.delete(path));
    kept.set(path, file);
  }
  return kept.get(path);
}

// Something a world cannot open without. Everything else waits for these.
export function grab(path) {
  urgent++;
  const file = get(path, "high");
  const done = () => {
    urgent--;
    pump();
  };
  file.then(done, done);
  return file;
}

// A full picture. `skip` is asked when its turn comes; null means not wanted.
export function queue(path, skip) {
  return new Promise((resolve, reject) => {
    line.push({ path, skip, resolve, reject });
    pump();
  });
}

// Move these to the front, the first of them first.
export function hurry(paths) {
  for (const path of [...paths].reverse()) {
    const i = line.findIndex((j) => j.path === path);
    if (i > 0) line.unshift(...line.splice(i, 1));
  }
}

// What the visitor may want next, fetched only when there is nothing else to do.
export function later(paths) {
  if (navigator.connection?.saveData) return;
  for (const path of paths) if (!kept.has(path) && !spare.includes(path)) spare.push(path);
  pump();
}

function pump() {
  while (!urgent && active < 2) {
    const job = line.shift();
    if (job?.skip?.()) {
      job.resolve(null);
      continue;
    }
    const path = job?.path ?? spare.shift();
    if (!path) return;
    active++;
    const file = get(path, job ? "auto" : "low");
    if (job) file.then(job.resolve, job.reject);
    const done = () => {
      active--;
      pump();
    };
    file.then(done, done);
  }
}

const small = (dir, names) => names.map((n) => smallOf(`${dir}/${n}.avif`));
export const STONE = ["stacked_stone_wall", "medieval_blocks_03", "weathered_brown_planks"].flatMap((n) => [`${n}_c`, `${n}_n`, `${n}_a`]);
const LAND = ["dashain/height.webp", ...small("dashain", ["sky", "ground"])];

export const PLANETS = [...small("space", ["jupiter", "mars", "moon", "mercury", "europa"]), ...["saturn", "ring", "neptune", "venus", "uranus"].map((n) => `space/${n}.webp`)];

// What each world opens with.
export const FIRST = {
  home: [...LAND, ...small("space", ["milkyway", "earth", "himalaya", "clouds", "lights"])],
  space: [...small("space", ["milkyway", "m101", "m51", "n1300"]), "space/cassini.glb"],
  dashain: [...LAND, ...small("dashain", STONE)],
};
