import type { ReactNode } from "react";
import { WebringScript } from "@webring-kit/next";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <WebringScript />
      </body>
    </html>
  );
}
