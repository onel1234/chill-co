import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

// Webhooks have no customer session. Keep elevated access on the server.
export async function paymentDatabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return createClient();
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
