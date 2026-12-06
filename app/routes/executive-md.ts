import { profileMarkdown } from "../markdown";

export function loader() {
  return new Response(profileMarkdown("executive"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
