DROP TABLE IF EXISTS files;

CREATE TABLE files (
  id TEXT PRIMARY KEY,
  filename TEXT,
  size INTEGER,
  status TEXT, -- pending, processed
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
