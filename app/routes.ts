import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/portfolio-layout.tsx", [
    index("routes/home.tsx"),
    route("en", "routes/en.tsx"),
  ]),
] satisfies RouteConfig;
