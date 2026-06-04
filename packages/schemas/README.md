# @webring-kit/schemas

JSON Schemas for Webring Kit manifests.

This package publishes schema files for tools, editors, CI workflows, and manifest maintainers.

## Install

```bash
pnpm add -D @webring-kit/schemas
```

```bash
npm install --save-dev @webring-kit/schemas
```

## Exports

```ts
import ringSchema from "@webring-kit/schemas/ring.schema.json";
import siteSchema from "@webring-kit/schemas/site.schema.json";
```

The package also exposes the schema files as package subpaths for tools that consume JSON Schema directly.

## Ring schema

Use `ring.schema.json` to validate a complete ring manifest.

```json
{
  "$schema": "https://webring.dev/schemas/ring.schema.json",
  "version": 1,
  "id": "indie-devs",
  "name": "Indie Devs Webring",
  "sites": [
    {
      "id": "alice",
      "title": "Alice's Notes",
      "url": "https://alice.example.com"
    }
  ]
}
```

## Site schema

Use `site.schema.json` for validating individual site entries in custom tooling.

## Related packages

- `@webring-kit/core` for runtime validation.
- `@webring-kit/cli` for command-line validation.
