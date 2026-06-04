import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, "src/define.ts"),
      name: "WebringKit",
      formats: ["es", "iife"],
      fileName: (format) =>
        format === "es" ? "webring-element.js" : "webring-element.iife.js",
    },
    rollupOptions: {
      output: {
        exports: "named",
      },
    },
  },
});
