import { NextResponse } from 'next/server';
import { verifyPayment } from '@/lib/verifyPayment';

export async function POST(request: Request) {
  try {
    const { transactionId, orderId, affiliateCode } = await request.json();
    if (!transactionId && !orderId) {
      return NextResponse.json({ error: 'Missing payment reference' }, { status: 400 });
    }
    return NextResponse.json(await verifyPayment(transactionId, orderId, affiliateCode));
  } catch (error) {
    console.error('Payment verification unavailable', error);
    return NextResponse.json({ pending: true }, { status: 503 });
  }
}
