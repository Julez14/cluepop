-- Only the date and aggregate request count are kept.
CREATE TABLE IF NOT EXISTS usage (
  day TEXT PRIMARY KEY,
  requests INTEGER NOT NULL
);
