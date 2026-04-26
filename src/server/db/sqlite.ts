// External imports
import BetterSqlite3 from "better-sqlite3";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

// Internal imports
import type { Database, NewThought, Thought } from "./interface.js";

type Row = {
  id: string;
  content: string;
  latitude: string | null;
  posted_at: number;
  night_date: string;
};

export class SqliteDatabase implements Database {
  private db: BetterSqlite3.Database;

  constructor(path: string) {
    this.db = new BetterSqlite3(path);
    this.db.pragma("journal_mode = WAL");
    const schemaPath = resolve(
      dirname(fileURLToPath(import.meta.url)),
      "../../../schema.sql"
    );
    this.db.exec(readFileSync(schemaPath, "utf8"));
  }

  async listThoughts(nightDate: string): Promise<Thought[]> {
    const rows = this.db
      .prepare<[string], Row>(
        `SELECT id, content, latitude, posted_at, night_date
         FROM thoughts
         WHERE night_date = ? AND deleted_at IS NULL
         ORDER BY posted_at DESC
         LIMIT 200`
      )
      .all(nightDate);
    return rows.map(rowToThought);
  }

  async insertThought(t: NewThought): Promise<Thought> {
    this.db
      .prepare(
        `INSERT INTO thoughts (id, content, latitude, posted_at, night_date, session_id)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(t.id, t.content, t.latitude, t.postedAt, t.nightDate, t.sessionId);
    return {
      id: t.id,
      content: t.content,
      latitude: t.latitude,
      postedAt: t.postedAt,
      nightDate: t.nightDate,
    };
  }

  async lastPostBySession(sessionId: string): Promise<number | null> {
    const row = this.db
      .prepare<[string], { posted_at: number }>(
        `SELECT posted_at FROM thoughts
         WHERE session_id = ?
         ORDER BY posted_at DESC LIMIT 1`
      )
      .get(sessionId);
    return row?.posted_at ?? null;
  }

  async softDelete(id: string): Promise<boolean> {
    const res = this.db
      .prepare(`UPDATE thoughts SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL`)
      .run(Date.now(), id);
    return res.changes > 0;
  }
}

function rowToThought(r: Row): Thought {
  return {
    id: r.id,
    content: r.content,
    latitude: r.latitude,
    postedAt: r.posted_at,
    nightDate: r.night_date,
  };
}
