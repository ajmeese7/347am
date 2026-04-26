import { type D1Database$Binding, D1Database } from "./server/db/d1.js";
import { Broadcaster } from "./server/lib/broadcast.js";
import { createApp } from "./server/app.js";

type Env = {
  DB: D1Database$Binding;
  ADMIN_SECRET?: string;
  SHOW_PAST_THOUGHTS?: string;
  ASSETS: { fetch(req: Request): Promise<Response> };
};

// One broadcaster per isolate. Workers may spin up multiple isolates, so the
// "awake" count is a lower bound on the true global count — that's fine for
// the vibe.
const broadcaster = new Broadcaster();

const app = createApp({
  getDb: (c) => new D1Database(((c as { env: Env }).env).DB),
  getBroadcaster: () => broadcaster,
  getAdminSecret: (c) => ((c as { env: Env }).env).ADMIN_SECRET,
  getShowPastThoughts: (c) =>
    ((c as { env: Env }).env).SHOW_PAST_THOUGHTS !== "false",
});

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      return app.fetch(req, env, ctx);
    }
    return env.ASSETS.fetch(req);
  },
};
