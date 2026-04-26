CREATE TABLE IF NOT EXISTS thoughts (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  latitude TEXT,
  posted_at INTEGER NOT NULL,
  night_date TEXT NOT NULL,
  session_id TEXT NOT NULL,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_thoughts_night_date ON thoughts(night_date);
CREATE INDEX IF NOT EXISTS idx_thoughts_session_posted ON thoughts(session_id, posted_at);
