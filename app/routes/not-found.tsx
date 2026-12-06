import { NotFound } from "../components/NotFound";

export function meta() {
  return [{ title: "Page not found | Tony Baker" }, { name: "robots", content: "noindex" }];
}

export default function NotFoundRoute() {
  return <NotFound />;
}
