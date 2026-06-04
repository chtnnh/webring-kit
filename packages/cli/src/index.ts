#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { RingValidator, type RingManifest } from "@webring-kit/core";

const __dirname = dirname(fileURLToPath(import.meta.url));

type CommandResult = {
  ok: boolean;
  code: number;
};

async function readJson(filePath: string): Promise<unknown> {
  const absolutePath = resolve(process.cwd(), filePath);

  try {
    return JSON.parse(await readFile(absolutePath, "utf8"));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      throw new Error(
        `File not found: ${filePath} resolved to ${absolutePath}`,
      );
    }

    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in ${filePath}: ${error.message}`);
    }

    throw error;
  }
}

async function readRing(path: string): Promise<RingManifest> {
  return new RingValidator().validate(await readJson(path));
}

async function validate(paths: string[]): Promise<CommandResult> {
  if (paths.length === 0)
    throw new Error("Usage: webring validate <ring.json...>");

  for (const path of paths) {
    const ring = await readRing(path);
    console.log(`✓ ${path}: ${ring.name} (${ring.sites.length} sites)`);
  }

  return { ok: true, code: 0 };
}

async function init(args: string[]): Promise<CommandResult> {
  const out = args[0] ?? "rings/example.json";
  const ring: RingManifest = {
    $schema: "https://webring.dev/schemas/ring.schema.json",
    version: 1,
    id: "example-ring",
    name: "Example Webring",
    description: "An example webring manifest.",
    homepage: "https://example.com/webring",
    sites: [
      {
        id: "alice",
        title: "Alice's Notes",
        url: "https://alice.example.com",
        description: "Example member site.",
      },
    ],
  };
  await writeFile(out, JSON.stringify(ring, null, 2) + "\n", "utf8");
  console.log(`Created ${out}`);
  return { ok: true, code: 0 };
}

async function checkSites(paths: string[]): Promise<CommandResult> {
  if (paths.length === 0)
    throw new Error("Usage: webring check-sites <ring.json...>");

  let failures = 0;

  for (const path of paths) {
    const ring = await readRing(path);
    console.log(`Checking ${ring.name}`);

    for (const site of ring.sites) {
      if (site.status === "archived") continue;
      try {
        const response = await fetch(site.url, {
          method: "HEAD",
          redirect: "follow",
        });
        if (!response.ok) {
          failures += 1;
          console.error(
            `✗ ${site.id}: ${site.url} returned HTTP ${response.status}`,
          );
        } else {
          console.log(`✓ ${site.id}: ${site.url}`);
        }
      } catch (error) {
        failures += 1;
        console.error(`✗ ${site.id}: ${(error as Error).message}`);
      }
    }
  }

  return { ok: failures === 0, code: failures === 0 ? 0 : 1 };
}

async function buildIndex(args: string[]): Promise<CommandResult> {
  const outIndex = args.indexOf("--out");
  const out = outIndex >= 0 ? args[outIndex + 1] : "public/webring-index.json";
  const inputs = args.filter(
    (arg, index) => arg !== "--out" && index !== outIndex + 1,
  );
  if (inputs.length === 0 || !out)
    throw new Error(
      "Usage: webring build-index <ring.json...> --out <index.json>",
    );

  const rings = await Promise.all(inputs.map(readRing));
  await writeFile(
    out,
    JSON.stringify({ version: 1, rings }, null, 2) + "\n",
    "utf8",
  );
  console.log(`Wrote ${out} with ${rings.length} rings`);
  return { ok: true, code: 0 };
}

function usage(): void {
  console.log(
    `Webring Kit CLI\n\nCommands:\n  webring init [out.json]\n  webring validate <ring.json...>\n  webring check-sites <ring.json...>\n  webring build-index <ring.json...> --out <index.json>\n`,
  );
}

async function main(): Promise<number> {
  const [, , command, ...args] = process.argv;

  try {
    switch (command) {
      case "init":
        return (await init(args)).code;
      case "validate":
        return (await validate(args)).code;
      case "check-sites":
        return (await checkSites(args)).code;
      case "build-index":
        return (await buildIndex(args)).code;
      case "help":
      case "--help":
      case "-h":
      case undefined:
        usage();
        return 0;
      default:
        console.error(`Unknown command: ${command}`);
        usage();
        return 1;
    }
  } catch (error) {
    console.error((error as Error).message);
    return 1;
  }
}

process.exitCode = await main();
