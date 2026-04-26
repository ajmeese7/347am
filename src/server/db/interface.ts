export type Thought = {
  id: string;
  content: string;
  latitude: string | null;
  postedAt: number;
  nightDate: string;
};

export type NewThought = {
  id: string;
  content: string;
  latitude: string | null;
  postedAt: number;
  nightDate: string;
  sessionId: string;
};

export interface Database {
  listThoughts(nightDate: string): Promise<Thought[]>;
  insertThought(t: NewThought): Promise<Thought>;
  lastPostBySession(sessionId: string): Promise<number | null>;
  softDelete(id: string): Promise<boolean>;
}
