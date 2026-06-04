"use client";

import Script from "next/script";
import { WebringBadge, WebringList, WebringNav } from "@webring-kit/react";

export type WebringScriptProps = {
  version?: string;
  strategy?: "beforeInteractive" | "afterInteractive" | "lazyOnload" | "worker";
};

export function WebringScript({ version = "0.1.0", strategy = "afterInteractive" }: WebringScriptProps) {
  return (
    <Script
      type="module"
      src={`https://cdn.jsdelivr.net/npm/@webring-kit/element@${version}/dist/webring-element.js`}
      strategy={strategy}
    />
  );
}

export { WebringBadge, WebringList, WebringNav };
