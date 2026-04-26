// In-memory pub/sub for SSE clients. Tracks the awake counter (one per
// active connection) and fans out new-post / removed-post events.
//
// On Cloudflare Workers each isolate gets its own instance — there is no
// global state across regions. That's acceptable: "awake" is a poetic count,
// not a billable metric, and post events are also reflected via the next
// fetch for clients on other isolates.

import type { Thought } from "../db/interface.js";

export type BroadcastEvent =
  | { type: "post"; thought: Thought }
  | { type: "remove"; id: string }
  | { type: "awake"; count: number };

type Listener = (e: BroadcastEvent) => void;

export class Broadcaster {
  private listeners = new Set<Listener>();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    this.emit({ type: "awake", count: this.listeners.size });
    return () => {
      this.listeners.delete(fn);
      this.emit({ type: "awake", count: this.listeners.size });
    };
  }

  awakeCount(): number {
    return this.listeners.size;
  }

  emit(e: BroadcastEvent): void {
    for (const fn of this.listeners) {
      try {
        fn(e);
      } catch {
        // ignore — the connection will close itself if it's broken
      }
    }
  }
}
