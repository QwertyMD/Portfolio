import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/app/App";
import { FIRST, grab } from "@/engine/net";
import "@/styles/fonts.css";
import "@/styles/base.css";
import "@/styles/list.css";
import "@/styles/home.css";

// Send for the first world's pictures now, rather than once its code is here.
if (/^#\/space/.test(location.hash)) for (const path of FIRST.space) grab(path).catch(() => {});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
