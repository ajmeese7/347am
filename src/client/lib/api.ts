import { getSessionId, utcOffsetMinutes } from "./session.js";

export type Thought = {
  id: string;
  content: string;
  latitude: string | null;
  postedAt: number;
  nightDate: string;
};

export type AppState = {
  serverNow: string;
  open: boolean;
  msUntilOpen: number;
  nightDate: string;
  showPastThoughts: boolean;
  awake: number;
  thoughts: Thought[];
  lastNightThoughts: Thought[];
};

export async function fetchState(): Promise<AppState> {
  const r = await fetch(`/api/state?offset=${utcOffsetMinutes()}`);
  if (!r.ok) throw new Error(`state ${r.status}`);
  return r.json();
}

export type PostResult =
  | { ok: true; thought: Thought }
  | { ok: false; error: string; status: number; msUntilNext?: number };

export async function postThought(content: string, latitude: string | null): Promise<PostResult> {
  const r = await fetch("/api/thoughts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      content,
      latitude,
      sessionId: getSessionId(),
      utcOffsetMinutes: utcOffsetMinutes(),
    }),
  });
  const body = (await r.json().catch(() => ({}))) as {
    error?: string;
    msUntilNext?: number;
    thought?: Thought;
  };
  if (!r.ok) {
    return {
      ok: false,
      status: r.status,
      error: typeof body.error === "string" ? body.error : `error ${r.status}`,
      msUntilNext: typeof body.msUntilNext === "number" ? body.msUntilNext : undefined,
    };
  }
  return { ok: true, thought: body.thought! };
}

export type StreamEvent =
  | { type: "post"; thought: Thought }
  | { type: "remove"; id: string }
  | { type: "awake"; count: number };

export function openStream(onEvent: (e: StreamEvent) => void): () => void {
  const es = new EventSource("/api/stream");
  const handler = (m: MessageEvent) => {
    try {
      onEvent(JSON.parse(m.data) as StreamEvent);
    } catch {
      // ignore malformed
    }
  };
  es.addEventListener("post", handler);
  es.addEventListener("remove", handler);
  es.addEventListener("awake", handler);
  return () => es.close();
}
