# Architecture

Webring Kit is intentionally split into data, logic, rendering, adapters, and examples.

## Data

Ring data is stored as JSON and validated against the runtime validator and JSON Schema.

## Core logic

`@webring-kit/core` has no framework dependency. It owns:

- manifest types
- URL validation and normalization
- source adapters
- caching
- previous/next/random site resolution

## Rendering

`@webring-kit/element` renders native Custom Elements. The default rendering mode is light DOM so the host site can style the widget naturally. Isolated mode uses Shadow DOM.

## Framework wrappers

React and Next helpers are thin wrappers. They should not duplicate core behavior.

## Maintainer tooling

The CLI validates manifests, checks sites, and can build an index across multiple rings.
