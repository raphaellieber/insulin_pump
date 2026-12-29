import { releaseAvailable } from "./lib/release";

export function proxy() {
  if (!releaseAvailable())
    return new Response("האתר מושהה עד להשלמת בדיקה", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
}
