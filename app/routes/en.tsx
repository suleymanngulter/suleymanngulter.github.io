import type { Route } from "./+types/en";
import { buildMeta } from "./home";

export function meta({}: Route.MetaArgs) {
  return buildMeta("en");
}

/** Sayfa portfolio-layout.tsx'te çizilir; bu route yalnızca İngilizce <head> etiketlerini verir. */
export default function HomeEn() {
  return null;
}
