import { useEffect, useMemo, useState } from "react";

import {
  FAQ_LD,
  LandingPage,
  LOCAL_BUSINESS_LD,
  OG_IMAGE,
  PAGE_DESC,
  PAGE_TITLE,
} from "./routes";
import { PRIVACY_DESC, PRIVACY_TITLE, PrivacyPage } from "./routes/privacy";
import { TERMS_DESC, TERMS_TITLE, TermsPage } from "./routes/terms";

const SITE_URL = "https://quickmantra.online";

type PageMeta = {
  title: string;
  description: string;
  path: string;
  type?: string;
  scripts?: unknown[];
};

const DEFAULT_META: PageMeta = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/",
  type: "website",
  scripts: [LOCAL_BUSINESS_LD, FAQ_LD],
};

const ROUTES: Record<string, PageMeta> = {
  "/": DEFAULT_META,
  "/privacy": {
    title: PRIVACY_TITLE,
    description: PRIVACY_DESC,
    path: "/privacy",
    type: "article",
  },
  "/terms": {
    title: TERMS_TITLE,
    description: TERMS_DESC,
    path: "/terms",
    type: "article",
  },
};

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }
  Object.entries(attrs).forEach(([key, value]) => element?.setAttribute(key, value));
}

function updateHead(meta: PageMeta) {
  document.title = meta.title;

  upsertMeta('meta[name="description"]', { name: "description", content: meta.description });
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: meta.title });
  upsertMeta('meta[property="og:description"]', {
    property: "og:description",
    content: meta.description,
  });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: `${SITE_URL}${meta.path}` });
  upsertMeta('meta[property="og:type"]', { property: "og:type", content: meta.type ?? "website" });
  upsertMeta('meta[property="og:image"]', { property: "og:image", content: OG_IMAGE });
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: meta.title });
  upsertMeta('meta[name="twitter:description"]', {
    name: "twitter:description",
    content: meta.description,
  });
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: OG_IMAGE });

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = `${SITE_URL}${meta.path}`;

  document.querySelectorAll('script[data-managed-json-ld="true"]').forEach((node) => node.remove());
  meta.scripts?.forEach((payload) => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.managedJsonLd = "true";
    script.text = JSON.stringify(payload);
    document.head.appendChild(script);
  });
}

function normalizePath(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </a>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const meta = useMemo(() => ROUTES[path] ?? { ...DEFAULT_META, title: "404 | Angel One Surat" }, [path]);

  useEffect(() => {
    updateHead(meta);
  }, [meta]);

  useEffect(() => {
    const onPopState = () => setPath(normalizePath(window.location.pathname));
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
        return;
      }

      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.hasAttribute("download")) return;

      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.hash) return;
      if (!ROUTES[normalizePath(url.pathname)]) return;

      event.preventDefault();
      window.history.pushState({}, "", url.pathname);
      setPath(normalizePath(url.pathname));
      window.scrollTo({ top: 0 });
    };

    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (path === "/") return <LandingPage />;
  if (path === "/privacy") return <PrivacyPage />;
  if (path === "/terms") return <TermsPage />;
  return <NotFoundPage />;
}
