import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ScoreRow {
  id: string;
  player_name: string;
  score: number;
  moves_left: number;
  won: boolean;
  max_cascade: number;
  created_at: string;
}
