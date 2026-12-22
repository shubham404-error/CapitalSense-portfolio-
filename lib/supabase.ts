import { createClient } from '@supabase/supabase-js';
import project from '@/config/supabase-public.json';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? project.url;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? project.publishableKey;

// Keep the default project-scoped storage key. All CapitalSense apps run on
// capitalsense.trade and use this same project, so they share one session.
export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
