import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "./styles.css";
import interFont from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import displayFont from "@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url";

import { Analytics } from "@vercel/analytics/react";
import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";
import type { Route } from "./+types/root";
import { SiteShell } from "./components/SiteShell";
import { NotFound } from "./components/NotFound";
import { themeScript } from "./components/ThemeSwitch";
import { profileList } from "./content/cv";
import motionScript from "./motion.js?url&no-inline";

export const links: Route.LinksFunction = () => [
  // The two fonts every page shows first. Without this they wait for the stylesheet to load.
  ...[interFont, displayFont].map((href) => ({
    rel: "preload",
    href,
    as: "font" as const,
    type: "font/woff2",
    crossOrigin: "anonymous" as const,
  })),
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
];

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  // Profile pages open with figures on screen. Their first paint waits for the motion script, so a
  // figure never shows its final value and then starts again from zero.
  const figuresOnArrival = profileList.some((profile) => pathname.startsWith(profile.path));
  return (
    // The theme script below may set data-theme before React hydrates.
    <html lang="en-NZ" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script defer blocking={figuresOnArrival ? "render" : undefined} src={motionScript} />
        <meta name="theme-color" content="#16302A" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
        {/* Vercel Web Analytics: cookieless page views, counted on each route change. */}
        <Analytics />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <SiteShell>
      <Outlet />
    </SiteShell>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <SiteShell>
      {notFound ? (
        <NotFound />
      ) : (
        <NotFound
          title="Something went wrong."
          text="The page failed to load. Try again, or start from the home page."
        />
      )}
    </SiteShell>
  );
}
