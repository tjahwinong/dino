import { useEffect } from "react";
import type { PageMeta } from "../lib/meta";

function setMeta(attr: "name" | "property", key: string, content: string | undefined): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === undefined) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function terapkanMeta(meta: PageMeta): void {
  document.title = meta.title;
  setMeta("name", "description", meta.description);
  setMeta("name", "robots", meta.robots);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!meta.canonical) {
    canonical?.remove();
  } else {
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = meta.canonical;
  }

  setMeta("property", "og:type", meta.type);
  setMeta("property", "og:site_name", "Jelajah Dino");
  setMeta("property", "og:locale", "id_ID");
  setMeta("property", "og:title", meta.title);
  setMeta("property", "og:description", meta.description);
  setMeta("property", "og:url", meta.canonical);
  setMeta("property", "og:image", meta.image);
  setMeta("property", "og:image:type", "image/jpeg");
  setMeta("property", "og:image:alt", meta.imageAlt);

  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", meta.title);
  setMeta("name", "twitter:description", meta.description);
  setMeta("name", "twitter:image", meta.image);
  setMeta("name", "twitter:image:alt", meta.imageAlt);

  let ld = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"][data-seo="jsonld"]');
  if (!ld) {
    ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.dataset.seo = "jsonld";
    document.head.appendChild(ld);
  }
  ld.textContent = JSON.stringify(meta.jsonLd);
}

export function Seo({ meta }: { meta: PageMeta }) {
  useEffect(() => {
    terapkanMeta(meta);
  }, [meta]);
  return null;
}
