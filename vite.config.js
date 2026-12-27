import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

// The engine and the opening screen are loaded on demand, which a browser finds
// out only after reading the main script. Name them in the page instead.
const early = {
  name: "early",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      const chunks = Object.values(bundle ?? {});
      const files = new Set();
      const add = (c) => {
        if (!c || c.isEntry || files.has(c.fileName)) return;
        files.add(c.fileName);
        c.imports.forEach((f) => add(bundle[f]));
      };
      for (const c of chunks) if (c.isDynamicEntry && /(engine\/stage|worlds\/home)\.js$/.test(c.facadeModuleId)) add(c);
      const font = chunks.find((c) => /mona-sans.*woff2$/.test(c.fileName));
      return [
        ...[...files].map((f) => ({ tag: "link", attrs: { rel: "modulepreload", crossorigin: true, href: `./${f}` }, injectTo: "head" })),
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
