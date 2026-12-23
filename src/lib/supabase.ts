import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

// Snapshot initial callback search/hash before Supabase's detectSessionInUrl cleans the URL bar
let initialSearch = typeof window !== 'undefined' ? window.location.search : '';
let initialHash = typeof window !== 'undefined' ? window.location.hash : '';

export function getInitialCallbackUrl(): { search: string; hash: string } {
  return { search: initialSearch, hash: initialHash };
}

export function clearInitialCallbackUrl(): void {
  initialSearch = '';
  initialHash = '';
}

if (!isSupabaseConfigured) {
  console.error(
    'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are missing.'
  );
}

export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-anon-key',
  {
    auth: {
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);
