import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/app/App";
import { FIRST, grab } from "@/engine/net";
import "@/styles/fonts.css";
import "@/styles/base.css";
import "@/styles/list.css";

// Send for the first world's pictures now, rather than once its code is here.
const first = /^#\/list/.test(location.hash) ? null : (location.hash.match(/^#\/(space|dashain)/)?.[1] ?? "home");
if (first) for (const path of FIRST[first]) grab(path).catch(() => {});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
