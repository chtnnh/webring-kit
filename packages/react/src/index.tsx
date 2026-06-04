import "@webring-kit/element";
import type * as React from "react";
import type { ComponentPropsWithoutRef } from "react";

type WebringNavElementProps = ComponentPropsWithoutRef<"webring-nav">;
type WebringListElementProps = ComponentPropsWithoutRef<"webring-list">;
type WebringBadgeElementProps = ComponentPropsWithoutRef<"webring-badge">;

export type WebringNavProps = Omit<
  WebringNavElementProps,
  "src" | "site" | "layout" | "theme" | "random"
> & {
  src: string;
  site?: string;
  layout?: "nav" | "compact" | "badge" | "list";
  theme?: "inherit" | "minimal" | "isolated";
  random?: boolean;
};

export function WebringNav({ random, ...props }: WebringNavProps) {
  if (random) {
    return <webring-nav {...props} random="true" />;
  }

  return <webring-nav {...props} />;
}

export type WebringListProps = Omit<
  WebringListElementProps,
  "src" | "theme"
> & {
  src: string;
  theme?: "inherit" | "minimal" | "isolated";
};

export function WebringList(props: WebringListProps) {
  return <webring-list {...props} />;
}

export type WebringBadgeProps = Omit<
  WebringBadgeElementProps,
  "src" | "theme"
> & {
  src: string;
  theme?: "inherit" | "minimal" | "isolated";
};

export function WebringBadge(props: WebringBadgeProps) {
  return <webring-badge {...props} />;
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "webring-nav": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        src?: string | undefined;
        site?: string | undefined;
        layout?: "nav" | "compact" | "badge" | "list" | undefined;
        theme?: "inherit" | "minimal" | "isolated" | undefined;
        random?: string | undefined;
        cache?: "memory" | "local" | "none" | undefined;
        "cache-ttl"?: string | undefined;
        label?: string | undefined;
        target?: "_self" | "_blank" | "_parent" | "_top" | undefined;
      };

      "webring-list": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        src?: string | undefined;
        theme?: "inherit" | "minimal" | "isolated" | undefined;
      };

      "webring-badge": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        src?: string | undefined;
        theme?: "inherit" | "minimal" | "isolated" | undefined;
      };
    }
  }
}
