-- Anonymous funnel events for the growth record: page_view (entrance marks
-- the visit), task_start (every calculator press, retries counted), task_error
-- and task_complete (a result shown). No visitor id: analytics mode is
-- aggregate, so rows are counts only.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT,
  occurred_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_name_time ON shipsite_events(name, occurred_at);
