# Security and CSP

Webring Kit fetches JSON and renders text. It does not execute code from manifests.

## Recommended CSP

```http
Content-Security-Policy:
  script-src 'self' https://cdn.jsdelivr.net;
  connect-src 'self' https://cdn.jsdelivr.net https://raw.githubusercontent.com;
```

Adjust `connect-src` for your ring JSON host.

## CDN pinning

Prefer versioned package URLs:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@webring-kit/element@0.1.0/dist/webring-element.js"></script>
```

Avoid unpinned `@latest` URLs in production.
