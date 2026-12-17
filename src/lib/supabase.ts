import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

// The game and local campaign work without a backend. Supabase is only
// required for the optional shared online leaderboard.
export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export interface ScoreRow {
  id: string;
  player_name: string;
  score: number;
  moves_left: number;
  won: boolean;
  max_cascade: number;
  created_at: string;
}
