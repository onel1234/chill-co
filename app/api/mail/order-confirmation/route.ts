import { after } from 'next/server';
import { sendNewOrderEmails } from '@/lib/mail';
import { createClient } from '@/lib/supabase/server';
import { paymentDatabase } from '@/lib/paymentDatabase';

// Online orders are notified directly by the payment verifier.
export async function POST(request: Request) {
  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (typeof body?.orderId !== 'string') {
    return Response.json({ error: 'Missing order ID' }, { status: 400 });
  }

  const db = await paymentDatabase();
  const { data: order, error } = await db.from('orders')
    .select('*, order_items!inner(*)')
    .eq('id', body.orderId)
    .eq('payment_method', 'cod')
    .eq('status', 'pending')
    .maybeSingle();
  if (error) {
    console.error('Could not load COD order', error.code);
    return Response.json({ error: 'Order lookup failed' }, { status: 500 });
  }
  // Checkout can save a guest order when profile creation fails.
  if (!order || (order.user_id ? order.user_id !== user.id : order.customer_email !== user.email)) {
    return Response.json({ error: 'Order not found' }, { status: 404 });
  }

  after(() => sendNewOrderEmails(order));
  return Response.json({ success: true });
}
