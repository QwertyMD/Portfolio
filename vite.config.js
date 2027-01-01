import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

// The engine and the opening screen are loaded on demand, which a browser finds
// out only after reading the main script. Name them in the page instead.
// Only the typeface is needed before visitors choose flight mode.
const early = {
  name: "early",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      const chunks = Object.values(bundle ?? {});
      const font = chunks.find((c) => /mona-sans.*woff2$/.test(c.fileName));
      return [
        ...(font ? [{ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: true, href: `./${font.fileName}` }, injectTo: "head" }] : []),
      ];
    },
  },
};

export default defineConfig({
  base: "./",
  plugins: [react(), early],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { chunkSizeWarningLimit: 900 },
});
