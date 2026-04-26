// External imports
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";

// Internal imports
import type { Database } from "./db/interface.js";
import { Broadcaster } from "./lib/broadcast.js";
import {
  isOpenAt,
  msUntilOpen,
  nightDate,
  previousNightDate,
} from "./lib/timegate.js";

export type AppEnv = {
  Variables: {
    db: Database;
    broadcaster: Broadcaster;
    adminSecret: string | undefined;
    showPastThoughts: boolean;
  };
};

const MAX_CONTENT = 280;
const RATE_LIMIT_MS = 5 * 60_000;

export function createApp(opts: {
  getDb: (c: { env?: unknown }) => Database;
  getBroadcaster: (c: { env?: unknown }) => Broadcaster;
  getAdminSecret: (c: { env?: unknown }) => string | undefined;
  getShowPastThoughts: (c: { env?: unknown }) => boolean;
}) {
  const app = new Hono<AppEnv>();

  app.use("*", async (c, next) => {
    c.set("db", opts.getDb(c));
    c.set("broadcaster", opts.getBroadcaster(c));
    c.set("adminSecret", opts.getAdminSecret(c));
    c.set("showPastThoughts", opts.getShowPastThoughts(c));
    await next();
  });

  app.get("/api/state", async (c) => {
    const offset = parseOffset(c.req.query("offset"));
    const now = new Date();
    const open = isOpenAt(now, offset);
    const tonight = nightDate(now, offset);
    const showPast = c.get("showPastThoughts");
    const db = c.get("db");

    const dateToShow = open || showPast ? tonight : tonight;
    const thoughts = await db.listThoughts(dateToShow);

    let lastNight: Awaited<ReturnType<Database["listThoughts"]>> = [];
    if (!open && showPast) {
      const prev = previousNightDate(now, offset);
      lastNight = await db.listThoughts(prev);
    }

    return c.json({
      serverNow: now.toISOString(),
      open,
      msUntilOpen: open ? 0 : msUntilOpen(now, offset),
      nightDate: tonight,
      showPastThoughts: showPast,
      awake: c.get("broadcaster").awakeCount(),
      thoughts,
      lastNightThoughts: lastNight,
    });
  });

  app.get("/api/thoughts", async (c) => {
    const offset = parseOffset(c.req.query("offset"));
    const date = c.req.query("date") ?? nightDate(new Date(), offset);
    const thoughts = await c.get("db").listThoughts(date);
    return c.json({ thoughts });
  });

  app.post("/api/thoughts", async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: "invalid json" }, 400);
    }
    const parsed = parsePostBody(body);
    if ("error" in parsed) return c.json({ error: parsed.error }, 400);
    const { content, latitude, sessionId, utcOffsetMinutes } = parsed;

    const now = new Date();
    if (!isOpenAt(now, utcOffsetMinutes)) {
      return c.json(
        { error: "door is locked", msUntilOpen: msUntilOpen(now, utcOffsetMinutes) },
        403
      );
    }

    const db = c.get("db");
    const last = await db.lastPostBySession(sessionId);
    if (last !== null && now.getTime() - last < RATE_LIMIT_MS) {
      const wait = RATE_LIMIT_MS - (now.getTime() - last);
      return c.json({ error: "too soon", msUntilNext: wait }, 429);
    }

    const thought = await db.insertThought({
      id: crypto.randomUUID(),
      content,
      latitude,
      postedAt: now.getTime(),
      nightDate: nightDate(now, utcOffsetMinutes),
      sessionId,
    });
    c.get("broadcaster").emit({ type: "post", thought });
    return c.json({ thought }, 201);
  });

  app.get("/api/stream", (c) => {
    const broadcaster = c.get("broadcaster");
    return streamSSE(c, async (stream) => {
      const queue: string[] = [];
      let resolveWait: (() => void) | null = null;

      const push = (event: string, data: unknown) => {
        queue.push(JSON.stringify({ event, data }));
        resolveWait?.();
      };

      const unsubscribe = broadcaster.subscribe((e) => push(e.type, e));
      // Initial sync of awake count for the new client
      push("awake", { type: "awake", count: broadcaster.awakeCount() });

      stream.onAbort(() => {
        unsubscribe();
        resolveWait?.();
      });

      try {
        // Send a comment every 25s to keep proxies / CF from closing the stream
        const heartbeat = setInterval(() => push("ping", { t: Date.now() }), 25_000);
        try {
          while (!stream.aborted) {
            while (queue.length) {
              const item = queue.shift()!;
              const { event, data } = JSON.parse(item);
              await stream.writeSSE({ event, data: JSON.stringify(data) });
            }
            await new Promise<void>((r) => {
              resolveWait = r;
            });
          }
        } finally {
          clearInterval(heartbeat);
        }
      } finally {
        unsubscribe();
      }
    });
  });

  app.delete("/api/admin/thoughts/:id", async (c) => {
    const secret = c.get("adminSecret");
    if (!secret) return c.json({ error: "admin disabled" }, 503);
    const auth = c.req.header("authorization");
    if (auth !== `Bearer ${secret}`) {
      return c.json({ error: "unauthorized" }, 401);
    }
    const id = c.req.param("id");
    const ok = await c.get("db").softDelete(id);
    if (!ok) return c.json({ error: "not found" }, 404);
    c.get("broadcaster").emit({ type: "remove", id });
    return c.json({ ok: true });
  });

  return app;
}

function parseOffset(raw: string | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < -14 * 60 || n > 14 * 60) return 0;
  return Math.round(n);
}

type PostParsed =
  | { error: string }
  | {
      content: string;
      latitude: string | null;
      sessionId: string;
      utcOffsetMinutes: number;
    };

function parsePostBody(body: unknown): PostParsed {
  if (typeof body !== "object" || body === null) return { error: "invalid body" };
  const b = body as Record<string, unknown>;

  const rawContent = typeof b.content === "string" ? b.content.trim() : "";
  if (!rawContent) return { error: "empty thought" };
  if (rawContent.length > MAX_CONTENT) return { error: "too long" };

  const sessionId = typeof b.sessionId === "string" ? b.sessionId.trim() : "";
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(sessionId)) return { error: "invalid session" };

  const offsetRaw = b.utcOffsetMinutes;
  const utcOffsetMinutes =
    typeof offsetRaw === "number" && Number.isFinite(offsetRaw) ? Math.round(offsetRaw) : null;
  if (utcOffsetMinutes === null || utcOffsetMinutes < -14 * 60 || utcOffsetMinutes > 14 * 60) {
    return { error: "invalid offset" };
  }

  let latitude: string | null = null;
  if (b.latitude != null) {
    if (typeof b.latitude !== "string") return { error: "invalid latitude" };
    const trimmed = b.latitude.trim();
    if (trimmed) {
      // Expect "41° N" / "34° S" — keep it tight to prevent abuse of the
      // attribution slot for arbitrary text.
      if (!/^\d{1,2}°\s[NS]$/.test(trimmed)) return { error: "invalid latitude" };
      latitude = trimmed;
    }
  }

  return { content: rawContent, latitude, sessionId, utcOffsetMinutes };
}
