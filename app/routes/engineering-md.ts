import { profileMarkdown } from "../markdown";

export function loader() {
  return new Response(profileMarkdown("engineering"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
