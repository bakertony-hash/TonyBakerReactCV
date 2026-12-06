import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "./styles.css";

import { Analytics } from "@vercel/analytics/react";
import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { SiteShell } from "./components/SiteShell";
import { NotFound } from "./components/NotFound";
import { themeScript } from "./components/ThemeSwitch";

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    // The theme script below may set data-theme before React hydrates.
    <html lang="en-NZ" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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
