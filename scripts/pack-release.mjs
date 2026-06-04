#!/usr/bin/env node

import { mkdir, rm } from "node:fs/promises";
import { execa } from "execa";

const packages = [
  "@webring-kit/core",
  "@webring-kit/schemas",
  "@webring-kit/element",
  "@webring-kit/react",
  "@webring-kit/next",
  "@webring-kit/cli",
];

const outDir = "release-tarballs";

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

for (const pkg of packages) {
  await execa(
    "pnpm",
    ["--filter", pkg, "pack", "--pack-destination", `${outDir}`],
    { stdio: "inherit" },
  );
}
