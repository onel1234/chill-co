import { createClient } from '@/lib/supabase/server';

// Online checkout only advances to confirmed after Genie verification.
export const visibleOrders = [
  'and(payment_method.eq.cod,status.in.(pending,confirmed,processing,shipped,delivered,completed))',
  'and(payment_method.eq.online,payment_transaction_id.not.is.null,status.in.(confirmed,processing,shipped,delivered,completed))',
].join(',');

export async function adminAccess() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return 'anonymous';

  const emails = (process.env.ADMIN_EMAILS ?? '').split(',').map(e => e.trim().toLowerCase());
  if (user.email && emails.includes(user.email.toLowerCase())) return 'admin';
  const { data } = await db.from('profiles').select('is_admin').eq('id', user.id).single();
  return data?.is_admin ? 'admin' : 'forbidden';
}
