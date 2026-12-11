-- Additive only. Historical events have no session/attribution; never invent it.
ALTER TABLE events ADD COLUMN event_key TEXT;
ALTER TABLE events ADD COLUMN session_id TEXT;
ALTER TABLE events ADD COLUMN landing_page TEXT;
ALTER TABLE events ADD COLUMN device TEXT;
ALTER TABLE events ADD COLUMN source TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS events_event_key ON events(event_key) WHERE event_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS events_funnel ON events(created_at, name, landing_page, device, source);
ALTER TABLE orders ADD COLUMN attribution TEXT;
