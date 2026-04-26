import type { Database, NewThought, Thought } from "./interface.js";

type D1Row = {
  id: string;
  content: string;
  latitude: string | null;
  posted_at: number;
  night_date: string;
};

export class D1Database implements Database {
  constructor(private db: D1Database$Binding) {}

  async listThoughts(nightDate: string): Promise<Thought[]> {
    const { results } = await this.db
      .prepare(
        `SELECT id, content, latitude, posted_at, night_date
         FROM thoughts
         WHERE night_date = ? AND deleted_at IS NULL
         ORDER BY posted_at DESC
         LIMIT 200`
      )
      .bind(nightDate)
      .all<D1Row>();
    return (results ?? []).map(rowToThought);
  }

  async insertThought(t: NewThought): Promise<Thought> {
    await this.db
      .prepare(
        `INSERT INTO thoughts (id, content, latitude, posted_at, night_date, session_id)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(t.id, t.content, t.latitude, t.postedAt, t.nightDate, t.sessionId)
      .run();
    return {
      id: t.id,
      content: t.content,
      latitude: t.latitude,
      postedAt: t.postedAt,
      nightDate: t.nightDate,
    };
  }

  async lastPostBySession(sessionId: string): Promise<number | null> {
    const row = await this.db
      .prepare(
        `SELECT posted_at FROM thoughts
         WHERE session_id = ?
         ORDER BY posted_at DESC LIMIT 1`
      )
      .bind(sessionId)
      .first<{ posted_at: number }>();
    return row?.posted_at ?? null;
  }

  async softDelete(id: string): Promise<boolean> {
    const res = await this.db
      .prepare(`UPDATE thoughts SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL`)
      .bind(Date.now(), id)
      .run();
    return (res.meta?.changes ?? 0) > 0;
  }
}

function rowToThought(r: D1Row): Thought {
  return {
    id: r.id,
    content: r.content,
    latitude: r.latitude,
    postedAt: r.posted_at,
    nightDate: r.night_date,
  };
}

// Cloudflare D1 binding type — re-declared locally to avoid leaking the
// global into the rest of the codebase.
export type D1Database$Binding = {
  prepare(query: string): {
    bind(...values: unknown[]): {
      all<T = unknown>(): Promise<{ results: T[] | null }>;
      first<T = unknown>(): Promise<T | null>;
      run(): Promise<{ meta?: { changes?: number } }>;
    };
  };
};
