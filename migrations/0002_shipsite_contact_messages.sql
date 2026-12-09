-- Contact form messages (POST /api/_site/contact) in the schema the platform's
-- contact probe reads: a "msg_" + 16-hex id, the page the message was sent
-- from, the payload JSON (name, email, message) and a created_at timestamp.
-- Replaces the 0001 contact_messages table, which the Worker no longer writes.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
