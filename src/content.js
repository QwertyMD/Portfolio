// Everything the site says about Aaryan lives here. Add a project to PROJECTS
// and every world picks it up; the art for each one is keyed by `id`.

export const PROFILE = {
  name: "Aaryan Dhakal",
  alias: "Qwerty",
  role: "Frontend developer",
  place: "Itahari, Nepal",
  about: [
    "I'm a frontend developer from Itahari, working at Sisanitech on Sisani-EPS, a prep platform for medical entrance exams.",
    "I study computer science at Biratnagar International College and lead the DevSphere community there: workshops, events, and the BIC Routine App we built together.",
    "Mostly JavaScript and React. Before that I spent a long time fixing strangers' Windows installs on the Atlas Discord.",
  ],
};

export const LINKS = [
  { id: "email", label: "Email", handle: "aaryandhakal2020@gmail.com", href: "mailto:aaryandhakal2020@gmail.com" },
  { id: "github", label: "GitHub", handle: "QwertyMD", href: "https://github.com/QwertyMD" },
  { id: "linkedin", label: "LinkedIn", handle: "aaa-ryan01", href: "https://www.linkedin.com/in/aaa-ryan01" },
  { id: "discord", label: "Discord", handle: "qwerty_4019", href: "https://discord.com/channels/@me" },
  { id: "instagram", label: "Instagram", handle: "aaa_ryan01", href: "https://www.instagram.com/aaa_ryan01" },
  { id: "facebook", label: "Facebook", handle: "aaa.ryan01", href: "https://www.facebook.com/aaa.ryan01" },
];

export const GROUPS = {
  solo: "Solo builds",
  crew: "With other people",
  small: "Small tools",
};

export const PROJECTS = [
  {
    id: "stream-site",
    name: "Stream Site",
    group: "solo",
    line: "Browse and watch films and shows, like the big third-party streaming sites.",
    detail: "The catalogue comes from TMDB and playback from Videasy. The repo is private, the site is open.",
    stack: ["React", "TMDB API", "Videasy"],
    live: "https://qwertymd.github.io/Streaming-Site/#/",
  },
  {
    id: "traffic-analyzer",
    name: "Traffic Analyzer",
    group: "solo",
    line: "Give it a photo of a road and it gives you traffic data.",
    detail: "Gemini reads the image, then the app turns what it saw into numbers a person can act on.",
    stack: ["JavaScript", "Gemini API", "Charts"],
    live: "https://qwertymd.github.io/Traffic-Analyzer",
    code: "https://github.com/QwertyMD/Traffic-Analyzer",
  },
  {
    id: "rental-fleet",
    name: "Rental Fleet",
    group: "solo",
    line: "Rent a vehicle as a customer, run the whole fleet as an admin.",
    detail: "Two roles in one system: bookings out front, fleet control behind the admin login. Private repo.",
    stack: ["Roles and auth", "Bookings", "Admin panel"],
  },
  {
    id: "zootopia",
    name: "Zootopia",
    group: "solo",
    line: "A game world built in Unity.",
    detail: "The one that leaves the browser behind. Unity and C#, private repo, playtesters only for now.",
    stack: ["Unity", "C#"],
  },
  {
    id: "devsphere",
    name: "DevSphere",
    group: "crew",
    line: "The community's own platform: member dashboards, plus an admin panel for events and projects.",
    detail: "Built with the DevSphere crew. Better Auth guards the routes, and the admin side manages events, members and projects.",
    stack: ["React", "TypeScript", "Better Auth", "Tailwind"],
    code: "https://github.com/QwertyMD/devsphere-frontend",
  },
  {
    id: "chat-app",
    name: "Chat App",
    group: "crew",
    line: "Realtime one-to-one and group chat, with typing indicators and read receipts.",
    detail: "Made with Aayush0966 to learn WebSockets properly. Socket rooms in front, Node and Prisma behind.",
    stack: ["TypeScript", "WebSockets", "Node", "Prisma"],
    code: "https://github.com/QwertyMD/chat-app",
  },
  {
    id: "winboat",
    name: "WinBoat",
    group: "crew",
    line: "A full Windows desktop on Linux, sharing the computer's CPU, memory, disk and graphics card.",
    detail: "A fork of the open-source WinBoat, reworked around the desktop itself. Memory, disk and an NVIDIA card are shared as Windows needs them, so Linux never gives them up.",
    stack: ["Rust", "Tauri", "Vue", "QEMU/KVM"],
    code: "https://github.com/QwertyMD/winboat",
  },
  {
    id: "password-manager",
    name: "Password Manager",
    group: "small",
    line: "Generates strong passwords and keeps them behind one master gate.",
    detail: "Random generation, masking and copy to clipboard.",
    stack: ["JavaScript", "Clipboard API"],
    live: "https://qwertymd.github.io/Password-Manager",
    code: "https://github.com/QwertyMD/Password-Manager",
  },
  {
    id: "music-player",
    name: "Music Player",
    group: "small",
    line: "Plays your tracks, with a queue, seeking and a now-playing bar.",
    detail: "Its real name is Audiora. Most of the work was in the audio element: play and pause races, progress, playlist state.",
    stack: ["JavaScript", "Web Audio", "CSS"],
    live: "https://qwertymd.github.io/Music-Player",
    code: "https://github.com/QwertyMD/Music-Player",
  },
  {
    id: "this-site",
    name: "This Site",
    group: "small",
    line: "The one you are in: a flight between planets and a kite fight under the Annapurnas.",
    detail: "Space uses pictures from Hubble, NASA and ESO. The mountains are real elevation data with satellite colour. The sound is made in the browser.",
    stack: ["Three.js", "GLSL", "React", "Web Audio"],
    code: "https://github.com/QwertyMD/Portfolio",
  },
];

export const WORLDS = [
  { id: "space", name: "Space", verb: "Fly between planets", key: "1" },
  { id: "dashain", name: "Dashain", verb: "Cut kites out of the sky", key: "2" },
];

// Alt text for the picture in public/projects/<id>.webp. Private projects have
// no screenshots, so they get a photograph and `photo: true`.
export const PICTURES = {
  "stream-site": { alt: "Stream Site's home page with a film picked out and a row of others below" },
  "traffic-analyzer": { alt: "A traffic report with charts of vehicle types and expected flow" },
  "rental-fleet": { alt: "A car park seen from straight above", photo: true },
  zootopia: { alt: "A red fox looking into the camera", photo: true },
  devsphere: { alt: "The DevSphere admin panel showing a grid of projects" },
  "chat-app": { alt: "A group conversation in the chat app" },
  winboat: { alt: "WinBoat with Windows 11 running and dials for processor, memory and storage" },
  "password-manager": { alt: "The form for adding a new password" },
  "music-player": { alt: "The Audiora player with a track's cover art and controls" },
  "this-site": { alt: "The opening screen, half orbit and half mountains, with Aaryan's name across both" },
};
export const picture = (id) => `${import.meta.env.BASE_URL}projects/${id}.webp`;
export const tinyPicture = (id) => `${import.meta.env.BASE_URL}projects/tiny/${id}.webp`;

export const CREDITS = [
  ["Planet maps", "Solar System Scope, CC BY 4.0", "https://www.solarsystemscope.com/textures/"],
  ["Milky Way", "ESO/S. Brunier, CC BY 4.0", "https://www.eso.org/public/images/eso0932a/"],
  ["Galaxies", "NASA, ESA and Hubble, CC BY 4.0", "https://esahubble.org/images/"],
  ["Earth and Cassini", "NASA", "https://science.nasa.gov/3d-resources/"],
  ["Europa", "USGS Astrogeology, from Voyager and Galileo", "https://astrogeology.usgs.gov/search/map/europa_voyager_galileo_ssi_global_mosaic_500m"],
  ["Mountains", "Terrain Tiles and SRTM; contains modified Copernicus Sentinel data 2020", "https://registry.opendata.aws/terrain-tiles/"],
  ["Sky and stone", "Poly Haven, CC0", "https://polyhaven.com/"],
  ["Photographs", "StockSnap and rawpixel, CC0", "https://stocksnap.io/"],
];

export const projectIndex = (id) => PROJECTS.findIndex((p) => p.id === id);
