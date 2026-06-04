# Theming

The component inherits typography and color from the host page by default.

## CSS Variables

```css
webring-nav {
  --webring-gap: 0.75rem;
  --webring-link-color: currentColor;
  --webring-link-decoration: underline;
  --webring-padding: 0.5rem 0;
  --webring-radius: 0.5rem;
}
```

## Isolated mode

Use isolated mode if the host page has aggressive global CSS:

```html
<webring-nav src="/ring.json" theme="isolated"></webring-nav>
```

In isolated mode, style with CSS parts:

```css
webring-nav::part(root) {
  border: 1px solid currentColor;
}

webring-nav::part(link) {
  font-weight: 600;
}
```
