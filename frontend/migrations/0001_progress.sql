CREATE TABLE IF NOT EXISTS academy_progress (
  owner_hash TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  snapshot TEXT NOT NULL
);
