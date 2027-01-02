// Everything the site says about Aaryan lives here. Add a project to PROJECTS
// and every world picks it up; the art for each one is keyed by `id`.

export const PROFILE = {
  name: "Aaryan Dhakal",
  alias: "Qwerty",
  role: "Frontend developer",
  place: "Itahari, Nepal",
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
  titan: "Titan",
  nova: "Nova",
  spark: "Spark",
};

export const PROJECTS = [
  {
    id: "winboat",
    name: "WinBoat",
    planet: "Europa",
    group: "titan",
    line: "A full Windows desktop on Linux, sharing the computer's CPU, memory, disk and graphics card.",
    detail: "A fork of the open-source WinBoat, reworked around the desktop itself: direct FreeRDP and VNC, dynamic RAM ballooning, thin-provisioned NVMe storage, shared NVIDIA GPU via Guesthouse GPU-PV, and bidirectional clipboard.",
    stack: ["Rust", "Tauri", "Vue", "QEMU/KVM"],
    code: "https://github.com/QwertyMD/winboat",
  },
  {
    id: "androway",
    name: "AndroWay",
    planet: "Saturn",
    group: "titan",
    line: "Local-first Android and Linux continuity over an encrypted peer connection.",
    detail: "Mutual TLS 1.3 QR pairing with pinned device identities and mDNS discovery across a Rust and Slint desktop app and a Kotlin Jetpack Compose Android client. File transfer, clipboard sync, remote input, notifications and casting are on the way.",
    stack: ["Rust", "Slint", "Kotlin", "Jetpack Compose"],
  },
  {
    id: "sweep",
    name: "Sweep",
    planet: "Mercury",
    group: "titan",
    line: "Safety-first Linux application uninstaller, residual cleaner and duplicate finder.",
    detail: "Lists launcher apps across pacman, AUR, Flatpak, Snap, apt and dnf, previews exact package removals, hunts post-uninstall XDG leftovers, cleans regenerable caches and deduplicates files with streaming BLAKE3.",
    stack: ["Rust", "Tauri", "React", "TypeScript", "Tailwind"],
    code: "https://github.com/QwertyMD/Sweep",
  },
  {
    id: "stream-site",
    name: "OpenFlix",
    planet: "Jupiter",
    group: "nova",
    line: "Browse and watch films and shows, like the big streaming sites.",
    detail: "Static React and Vite app powered by TMDB metadata, Firebase and third-party embed players.",
    stack: ["React", "Vite", "Tailwind", "TMDB API", "Firebase"],
    live: "https://openflix.aaryandhakal.com.np",
    code: "https://github.com/QwertyMD/Streaming-Site",
  },
  {
    id: "ridge",
    name: "Ridge",
    planet: "Neptune",
    group: "nova",
    line: "A dark, full-screen music player with a live WebGL record you can grab to seek.",
    detail: "Catalogue from Deezer, audio via YouTube, synced lyrics from LRCLIB and offline playback for local files, backed by a Cloudflare Worker API.",
    stack: ["React", "TypeScript", "WebGL", "Cloudflare Workers"],
    live: "https://ridge.aaryandhakal.com.np",
    code: "https://github.com/QwertyMD/Ridge",
  },
  {
    id: "this-site",
    name: "This Site",
    planet: "Moon",
    group: "nova",
    line: "The one you are in: a flight between real planets across three galaxies.",
    detail: "Uses photography from Hubble, NASA, ESO and Solar System Scope, with procedural shaders and sound synthesised in the browser.",
    stack: ["Three.js", "GLSL", "React", "Web Audio"],
    code: "https://github.com/QwertyMD/Portfolio",
  },
  {
    id: "per-tab-volume",
    name: "Per-Tab Volume",
    planet: "Uranus",
    group: "spark",
    line: "Control volume and mute per browser tab, with keyboard shortcuts.",
    detail: "Single Manifest V3 extension codebase running on Firefox, LibreWolf and Chromium, with per-tab gain, mute toggle and hotkeys.",
    stack: ["JavaScript", "WebExtensions MV3", "CSS"],
    code: "https://github.com/QwertyMD/per-tab-volume",
  },
  {
    id: "dark-mode",
    name: "Dark Mode",
    planet: "Mars",
    group: "spark",
    line: "Compact monochrome dark mode with smart invert for any page.",
    detail: "Single Manifest V3 extension running across Firefox, LibreWolf and Chromium without breaking media or images.",
    stack: ["JavaScript", "WebExtensions MV3", "CSS"],
    code: "https://github.com/QwertyMD/dark-mode",
  },
  {
    id: "umbriel-config",
    name: "Umbriel Config",
    planet: "Earth",
    group: "spark",
    line: "Wayland scrolling compositor configuration with custom GLSL shaders and a monochrome shell theme.",
    detail: "Modular TOML setup for Umbriel with custom window-sweep, shatter-move, workspace tilt-rotate and saturation shaders, Noctalia palette and Fish toggle scripts.",
    stack: ["TOML", "GLSL", "Fish", "Wayland"],
    code: "https://github.com/QwertyMD/umbriel-config",
  },
];

export const WORLDS = [
  { id: "space", name: "Space", verb: "Fly between planets", key: "1" },
];

// Alt text for the picture in public/projects/<id>.webp.
export const PICTURES = {
  winboat: { alt: "WinBoat monochrome dashboard with Harbor panorama, Windows 11 status and CPU, memory and storage meters" },
  androway: { alt: "Blurred preview of AndroWay's dark continuity interface" },
  sweep: { alt: "Sweep desktop app listing installed Linux applications with package removal preview and residual files" },
  "stream-site": { alt: "OpenFlix home page with a featured show and carousel below" },
  ridge: { alt: "Ridge dark music player with cover-tinted WebGL record and playback controls" },
  "this-site": { alt: "The opening screen showing Earth from orbit with Aaryan Dhakal across the sky" },
  "per-tab-volume": { alt: "Per-Tab Volume browser extension popup showing tab volume slider and mute controls" },
  "dark-mode": { alt: "Dark Mode browser extension popup over a monochrome smart-inverted page" },
  "umbriel-config": { alt: "Umbriel Wayland desktop configuration with Noctalia monochrome palette and shader config" },
};
export const picture = (id) => `${import.meta.env.BASE_URL}projects/${id}.webp`;
export const tinyPicture = (id) => `${import.meta.env.BASE_URL}projects/tiny/${id}.webp`;

export const CREDITS = [
  ["Planet maps", "Solar System Scope, CC BY 4.0", "https://www.solarsystemscope.com/textures/"],
  ["Milky Way", "ESO/S. Brunier, CC BY 4.0", "https://www.eso.org/public/images/eso0932a/"],
  ["Galaxies", "NASA, ESA and Hubble, CC BY 4.0", "https://esahubble.org/images/"],
  ["Earth and Cassini", "NASA", "https://science.nasa.gov/3d-resources/"],
  ["Europa", "USGS Astrogeology, from Voyager and Galileo", "https://astrogeology.usgs.gov/search/map/europa_voyager_galileo_ssi_global_mosaic_500m"],
];

export const projectIndex = (id) => PROJECTS.findIndex((p) => p.id === id);
