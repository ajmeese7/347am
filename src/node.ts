// External imports
import { Hono } from "hono";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";

// Internal imports
import { Broadcaster } from "./server/lib/broadcast.js";
import { SqliteDatabase } from "./server/db/sqlite.js";
import { createApp } from "./server/app.js";

const PORT = Number(process.env.PORT ?? 8787);
const DB_PATH = process.env.DB_PATH ?? "./data.db";
const ADMIN_SECRET = process.env.ADMIN_SECRET;
const SHOW_PAST_THOUGHTS = process.env.SHOW_PAST_THOUGHTS !== "false";
const SERVE_STATIC = process.env.SERVE_STATIC !== "false";

const db = new SqliteDatabase(DB_PATH);
const broadcaster = new Broadcaster();

const api = createApp({
  getDb: () => db,
  getBroadcaster: () => broadcaster,
  getAdminSecret: () => ADMIN_SECRET,
  getShowPastThoughts: () => SHOW_PAST_THOUGHTS,
});

const root = new Hono();
root.route("/", api);

const distDir = resolve(process.cwd(), "dist");
if (SERVE_STATIC && existsSync(distDir)) {
  // Serve built frontend assets, with SPA fallback to index.html.
  root.use("/*", serveStatic({ root: "./dist" }));
  root.get("*", serveStatic({ path: "./dist/index.html" }));
}

serve({ fetch: root.fetch, port: PORT }, (info) => {
  console.log(`3:47 AM — listening on http://localhost:${info.port}`);
  console.log(`  db:    ${DB_PATH}`);
  console.log(`  admin: ${ADMIN_SECRET ? "enabled" : "disabled (set ADMIN_SECRET)"}`);
  console.log(`  past:  ${SHOW_PAST_THOUGHTS ? "visible when locked" : "hidden"}`);
});
