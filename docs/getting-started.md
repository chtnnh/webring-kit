# Getting Started

## Add a webring to your site

```html
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@webring-kit/element@0.1.0/dist/webring-element.js">
</script>

<webring-nav
  src="https://cdn.jsdelivr.net/gh/example/webring@main/rings/example.json"
  site="https://alice.example.com">
</webring-nav>
```

## Create a ring manifest

```bash
pnpm dlx @webring-kit/cli init rings/my-ring.json
```

Edit the JSON and validate it:

```bash
pnpm dlx @webring-kit/cli validate rings/my-ring.json
```

## Recommended hosting

For public rings, host JSON through GitHub Pages or a pinned jsDelivr URL. Any HTTPS endpoint with CORS enabled also works.
