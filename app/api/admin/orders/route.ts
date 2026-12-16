import { adminAccess, visibleOrders } from '@/lib/adminOrders';
import { sendOrderShippedEmail } from '@/lib/mail';
import { pendingStatuses } from '@/lib/orders';
import { paymentDatabase } from '@/lib/paymentDatabase';

export async function PATCH(request: Request) {
  const access = await adminAccess();
  if (access !== 'admin') {
    return Response.json({ error: 'Admin access required.' }, { status: access === 'anonymous' ? 401 : 403 });
  }
  const body = await request.json().catch(() => null);
  const id = body?.orderId;
  if (typeof id !== 'string' || !/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) {
    return Response.json({ error: 'Invalid order ID.' }, { status: 400 });
  }

  const db = await paymentDatabase();
  // Only the request that transitions the order sends a notification.
  const { data, error } = await db.from('orders')
    .update({ status: 'shipped' })
    .eq('id', id)
    .or(visibleOrders)
    .in('status', pendingStatuses)
    .select('id,customer_email,total')
    .maybeSingle();
  if (error) {
    console.error('Order shipment update failed', error.code);
    return Response.json({ error: 'Could not update the order.' }, { status: 500 });
  }
  if (!data) {
    return Response.json({ error: 'Order unavailable or already shipped. Refresh the dashboard.' }, { status: 409 });
  }

  try {
    if (!data.customer_email || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(data.customer_email)) {
      throw new Error('Missing or invalid customer email');
    }
    await sendOrderShippedEmail(data.customer_email, data.id, data.total);
    return Response.json({ emailSent: true });
  } catch (error) {
    console.error('Shipment notification failed', id, error);
    return Response.json({ emailSent: false });
  }
}
