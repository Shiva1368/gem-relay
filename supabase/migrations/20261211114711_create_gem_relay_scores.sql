/*
# Create gem_relay_scores table (single-tenant, no auth)

1. New Tables
- `gem_relay_scores`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `player_name` (text, not null) — name entered by the player on game over
  - `score` (integer, not null) — final score of the run
  - `moves_left` (integer, not null, default 0) — moves remaining when the run ended
  - `won` (boolean, not null) — whether the 1,200-point target was reached
  - `max_cascade` (integer, not null, default 0) — longest cascade chain in the run
  - `created_at` (timestamp, default now())

2. Security
- Enable RLS on `gem_relay_scores`.
- Grant SELECT + INSERT to `anon` + `authenticated` (no sign-in screen; scores are intentionally public so a shared leaderboard works).
- Four separate policies, all `TO anon, authenticated`: public read; insert restricted to sane values (name length, score range) so browsers can't inject arbitrary rows; no update/delete.

3. Notes
- Single-tenant, no-auth app. `USING (true)` on SELECT is intentional: the leaderboard is public read-only data.
- No `user_id` column: the game has no accounts and none are wanted.
- INSERT validation happens in policy + WITH CHECK so junk payloads are rejected server-side.
*/

CREATE TABLE IF NOT EXISTS gem_relay_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  score integer NOT NULL,
  moves_left integer NOT NULL DEFAULT 0,
  won boolean NOT NULL DEFAULT false,
  max_cascade integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gem_relay_scores_score_idx
  ON gem_relay_scores (score DESC);

ALTER TABLE gem_relay_scores ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON gem_relay_scores TO anon, authenticated;

DROP POLICY IF EXISTS "anyone can view leaderboard" ON gem_relay_scores;
CREATE POLICY "anyone can view leaderboard"
ON gem_relay_scores FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "anyone can submit score" ON gem_relay_scores;
CREATE POLICY "anyone can submit score"
ON gem_relay_scores FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(player_name) BETWEEN 1 AND 16
  AND score >= 0
  AND score <= 1000000
  AND moves_left >= 0
  AND moves_left <= 25
  AND max_cascade >= 0
  AND max_cascade <= 1000
);