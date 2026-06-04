export const componentStyles = `
:where(webring-nav, webring-list, webring-badge) {
  display: block;
  color: inherit;
  font: inherit;
}

:where(webring-nav [data-webring-root], webring-list [data-webring-root], webring-badge [data-webring-root]) {
  box-sizing: border-box;
  font: var(--webring-font, inherit);
  color: var(--webring-color, inherit);
}

:where(webring-nav .webring-nav) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: var(--webring-justify, center);
  gap: var(--webring-gap, 0.75rem);
  padding: var(--webring-padding, 0.5rem 0);
  border: var(--webring-border, 0);
  border-radius: var(--webring-radius, 0);
  background: var(--webring-background, transparent);
}

:where(webring-nav[data-layout="compact"] .webring-nav) {
  justify-content: flex-start;
  gap: var(--webring-compact-gap, 0.5rem);
  font-size: var(--webring-compact-font-size, 0.875em);
}

:where(webring-nav[data-layout="badge"] .webring-nav, webring-badge .webring-badge) {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: var(--webring-badge-padding, 0.25rem 0.5rem);
  border: var(--webring-badge-border, 1px solid currentColor);
  border-radius: var(--webring-badge-radius, 999px);
  font-size: var(--webring-badge-font-size, 0.875em);
}

:where(webring-nav a, webring-list a, webring-badge a) {
  color: var(--webring-link-color, currentColor);
  text-decoration: var(--webring-link-decoration, underline);
  text-underline-offset: var(--webring-link-underline-offset, 0.15em);
}

:where(webring-nav a[aria-disabled="true"]) {
  color: var(--webring-muted-color, color-mix(in srgb, currentColor 55%, transparent));
  pointer-events: none;
  text-decoration: none;
}

:where(webring-list ul) {
  display: grid;
  gap: var(--webring-list-gap, 0.5rem);
  padding-inline-start: var(--webring-list-padding-start, 1.25rem);
}

:where(webring-list .webring-site-description) {
  color: var(--webring-muted-color, color-mix(in srgb, currentColor 70%, transparent));
  font-size: var(--webring-description-font-size, 0.9em);
}

:where([data-webring-state="loading"], [data-webring-state="error"]) {
  color: var(--webring-muted-color, currentColor);
}

@media (prefers-reduced-motion: reduce) {
  :where(webring-nav *, webring-list *, webring-badge *) {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
`;

export function createStyleElement(): HTMLStyleElement {
  const style = document.createElement("style");
  style.setAttribute("data-webring-style", "");
  style.textContent = componentStyles;
  return style;
}
