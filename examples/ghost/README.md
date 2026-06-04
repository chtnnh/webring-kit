# Ghost Example

1. Go to Ghost Admin → Settings → Code Injection.
2. Add this to the footer:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@webring-kit/element@0.1.0/dist/webring-element.js"></script>
```

3. Add this in an HTML card or theme template:

```html
<webring-nav
  src="https://cdn.jsdelivr.net/gh/example/webring@main/rings/example.json"
  layout="compact"
  theme="inherit">
</webring-nav>
```
