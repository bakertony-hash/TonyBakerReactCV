import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("engineering", "routes/engineering.tsx"),
  route("executive", "routes/executive.tsx"),
  route("llms.txt", "routes/llms-txt.ts"),
  route("engineering.md", "routes/engineering-md.ts"),
  route("executive.md", "routes/executive-md.ts"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
