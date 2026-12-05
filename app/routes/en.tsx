import type { Route } from "./+types/en";
import { buildMeta, Portfolio } from "./home";

export function meta({}: Route.MetaArgs) {
  return buildMeta("en");
}

export default function HomeEn() {
  return <Portfolio lang="en" />;
}
