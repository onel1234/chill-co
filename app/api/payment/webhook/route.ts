import { NextResponse } from 'next/server';
import { verifyPayment } from '@/lib/verifyPayment';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tx = body.transaction ?? body.data?.transaction ?? body.data ?? body;
    const transactionId = tx.transactionId ?? tx.id ?? tx._id;
    const orderId = tx.localId ?? tx.orderId;
    if (!transactionId && !orderId) {
      return NextResponse.json({ error: 'Missing payment reference' }, { status: 400 });
    }
    await verifyPayment(transactionId, orderId);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook verification unavailable', error);
    return NextResponse.json({ received: false }, { status: 503 });
  }
}
