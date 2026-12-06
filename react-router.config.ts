import type { Config } from "@react-router/dev/config";

export default {
  ssr: false,
  prerender: [
    "/",
    "/engineering",
    "/executive",
    "/404",
    "/llms.txt",
    "/engineering.md",
    "/executive.md",
  ],
} satisfies Config;
