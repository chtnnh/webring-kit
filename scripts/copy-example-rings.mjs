import { cp, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const targets = [
  "examples/vanilla/public/rings/example.json",
  "examples/react-vite/public/rings/example.json",
  "examples/next-app/public/rings/example.json",
  "examples/sveltekit/static/rings/example.json",
  "examples/astro/public/rings/example.json",
  "examples/eleventy/rings/example.json"
];

for (const target of targets) {
  await mkdir(dirname(target), { recursive: true });
  await cp("rings/example.json", target);
}

console.log("Copied example rings.");
