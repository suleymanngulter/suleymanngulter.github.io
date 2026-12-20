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
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg?v=2" },
  { rel: "icon", href: "/favicon.ico?v=2", sizes: "any" },
  { rel: "icon", type: "image/png", href: "/favicon-32.png?v=2", sizes: "32x32" },
  { rel: "icon", type: "image/png", href: "/favicon-48.png?v=2", sizes: "48x48" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2" },
  // Fontlar kendi sunucumuzdan (public/fonts, OFL): ilk çizimde yedek font → Space Mono kayması olmasın.
  ...["400-latin", "400-latin-ext", "700-latin", "700-latin-ext"].map((name) => ({
    rel: "preload",
    href: `/fonts/space-mono-${name}.woff2`,
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous" as const,
  })),
  ...["latin", "latin-ext"].map((name) => ({
    rel: "preload",
    href: `/fonts/ibm-plex-sans-${name}.woff2`,
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous" as const,
  })),
];

/**
 * 3D yolculuk açılacak mı, sayfa çizilmeden önce karar ver: html'e "journey-3d"
 * sınıfı eklenir ve CSS ilk karede doğru düzeni kurar (hydration'da zıplama olmaz).
 */
const JOURNEY_MODE_SCRIPT = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var c=document.createElement("canvas");if(c.getContext("webgl2")||c.getContext("webgl"))document.documentElement.classList.add("journey-3d")}catch(e){}})();`;

export function Layout({ children }: { children: React.ReactNode }) {
  // /en ve altı İngilizce, geri kalan her şey Türkçe.
  const { pathname } = useLocation();
  const lang = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "tr";
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <script dangerouslySetInnerHTML={{ __html: JOURNEY_MODE_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
