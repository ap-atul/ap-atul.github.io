import { defineMiddleware } from "astro:middleware";
import { withUtm } from "@/lib/utm";

/** Tags every external link on every page, in dev and at build time. See src/lib/utm.ts. */
export const onRequest = defineMiddleware(async ({ url }, next) => {
  const res = await next();
  if (!res.headers.get("content-type")?.includes("text/html")) return res;
  return new Response(withUtm(await res.text(), url.pathname), res);
});
