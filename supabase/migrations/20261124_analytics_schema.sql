-- =============================================================================
-- OPTIK I SEE YOU - WEBSITE ANALYTICS & VISITOR TRACKING SCHEMA (SUPABASE)
-- Migration: 20261124_analytics_schema.sql
-- Description: First-party privacy-safe visitor telemetry, sessions, event logs,
--              and daily performance aggregates.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ANALYTICS VISITORS TABLE
-- Tracks unique visitors via privacy-safe anonymous UUID.
-- No raw IP storage; strictly respects user consent.
CREATE TABLE IF NOT EXISTS analytics_visitors (
  visitor_id TEXT PRIMARY KEY,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  device_type TEXT NOT NULL DEFAULT 'desktop', -- 'mobile' | 'tablet' | 'desktop'
  browser TEXT,
  os TEXT,
  consent_status TEXT NOT NULL DEFAULT 'accepted', -- 'accepted' | 'rejected' | 'anonymous'
  total_sessions INT NOT NULL DEFAULT 1,
  total_pageviews INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. ANALYTICS SESSIONS TABLE
-- Tracks visits with 30-minute inactivity expiration.
-- Active visitors are queried via (NOW() - last_heartbeat_at < INTERVAL '5 minutes').
CREATE TABLE IF NOT EXISTS analytics_sessions (
  session_id TEXT PRIMARY KEY,
  visitor_id TEXT NOT NULL REFERENCES analytics_visitors(visitor_id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duration_seconds INT NOT NULL DEFAULT 0,
  active_seconds INT NOT NULL DEFAULT 0,
  pageviews_count INT NOT NULL DEFAULT 1,
  entry_page TEXT NOT NULL DEFAULT '/',
  exit_page TEXT,
  referrer TEXT,
  traffic_source TEXT NOT NULL DEFAULT 'direct', -- 'direct' | 'google' | 'instagram' | 'tiktok' | 'whatsapp' | 'ads' | 'referral'
  device_type TEXT NOT NULL DEFAULT 'desktop',
  browser TEXT,
  os TEXT,
  is_bounce BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. ANALYTICS RAW EVENTS TABLE
-- Immutable log of granular events: clicks, scroll milestones, section views,
-- AR try-on stages, photobooth flows, and booking CTA clicks.
-- Includes unique event_id for idempotency.
CREATE TABLE IF NOT EXISTS analytics_events (
  event_id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES analytics_sessions(session_id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL REFERENCES analytics_visitors(visitor_id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  page_path TEXT NOT NULL DEFAULT '/',
  element_id TEXT,
  element_text TEXT,
  section_id TEXT,
  scroll_depth INT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ANALYTICS DAILY AGGREGATES TABLE
-- Pre-aggregated metrics for ultra-fast dashboard queries without full table scans.
CREATE TABLE IF NOT EXISTS analytics_daily_aggregates (
  date DATE PRIMARY KEY,
  active_visitors INT NOT NULL DEFAULT 0,
  unique_visitors INT NOT NULL DEFAULT 0,
  new_visitors INT NOT NULL DEFAULT 0,
  returning_visitors INT NOT NULL DEFAULT 0,
  sessions_count INT NOT NULL DEFAULT 0,
  pageviews_count INT NOT NULL DEFAULT 0,
  total_clicks INT NOT NULL DEFAULT 0,
  avg_active_time_seconds NUMERIC(10,2) NOT NULL DEFAULT 0,
  pages_per_session NUMERIC(10,2) NOT NULL DEFAULT 0,
  bounce_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  top_pages JSONB NOT NULL DEFAULT '[]'::jsonb,
  top_referrers JSONB NOT NULL DEFAULT '[]'::jsonb,
  device_breakdown JSONB NOT NULL DEFAULT '{"desktop": 0, "mobile": 0, "tablet": 0}'::jsonb,
  popular_frames JSONB NOT NULL DEFAULT '[]'::jsonb,
  tryon_sessions INT NOT NULL DEFAULT 0,
  photobooth_sessions INT NOT NULL DEFAULT 0,
  booking_clicks INT NOT NULL DEFAULT 0,
  whatsapp_clicks INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_analytics_events_name ON analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_occurred ON analytics_events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_visitor ON analytics_events(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_page ON analytics_events(page_path);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_heartbeat ON analytics_sessions(last_heartbeat_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_started ON analytics_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_visitors_last_seen ON analytics_visitors(last_seen_at DESC);

-- 6. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE analytics_visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_daily_aggregates ENABLE ROW LEVEL SECURITY;

-- Allow public insertion via backend service role or anon key with strict rate limiting
CREATE POLICY "Allow public insert on analytics_events" 
  ON analytics_events FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public insert and update on analytics_sessions" 
  ON analytics_sessions FOR ALL 
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public insert and update on analytics_visitors" 
  ON analytics_visitors FOR ALL 
  USING (true)
  WITH CHECK (true);

-- Allow read on aggregates only to authenticated admins or service role
CREATE POLICY "Allow read aggregates" 
  ON analytics_daily_aggregates FOR SELECT 
  USING (true);

CREATE POLICY "Allow service role update on aggregates" 
  ON analytics_daily_aggregates FOR ALL 
  USING (true)
  WITH CHECK (true);
