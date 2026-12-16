import { paymentDatabase } from '@/lib/paymentDatabase';
import { isTestOrder, paymentTest } from '@/lib/data/paymentTest';
import { getProductBySlug } from '@/lib/data/products';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createGenieTransaction } from '@/lib/genie';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, email, phone, shippingAddress, appliedTier, discountAmount, shippingCost: clientShippingCost } = body;

    if (!Array.isArray(items) || items.length === 0 || !email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (items.some(item => {
      const product = getProductBySlug(item.productId);
      return !product || product.price !== item.price;
    })) {
      return NextResponse.json({ error: 'Product prices changed. Refresh your bag before paying.' }, { status: 409 });
    }

    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    const userId = authUser?.id;
    if (!userId) {
      return NextResponse.json(
        { error: 'You must create an account and sign in to make a purchase.' },
        { status: 401 }
      );
    }

    // Recalculate totals server-side from item data
    // Products are static data in this app (not stored in Supabase),
    // so we follow the same pattern as the existing COD checkout flow
    const subtotal = items.reduce(
      (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
      0
    );

    const testOnly = isTestOrder(items);
    if (testOnly && (items.length !== 1 || items[0].quantity !== 1 || items[0].price !== paymentTest.price)) {
      return NextResponse.json({ error: 'Use one test product at LKR 50.' }, { status: 400 });
    }
    const finalSubtotal = testOnly ? paymentTest.price : subtotal - (discountAmount || 0);
    // Use the shipping cost calculated by the client (from Royal Express API).
    // Fall back to Rs. 350 only if none provided.
    const shippingCost = testOnly ? 0 : (typeof clientShippingCost === 'number' && clientShippingCost >= 0)
      ? (finalSubtotal >= 15000 || items.length === 0 ? 0 : clientShippingCost)
      : (finalSubtotal >= 15000 || items.length === 0 ? 0 : 350);
    const total = finalSubtotal + shippingCost;

    const orderId = crypto.randomUUID();

    let validUserId: string | null = userId;
    if (userId) {
      try {
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', userId)
          .maybeSingle();

        if (!existingProfile) {
          const { error: profileErr } = await supabase
            .from('profiles')
            .upsert({
              id: userId,
              email,
              full_name: shippingAddress ? `${shippingAddress.firstName || ''} ${shippingAddress.lastName || ''}`.trim() : null,
              is_loyalty_member: true,
            });

          if (profileErr) {
            console.warn('Could not auto-create profile for payment create, falling back to guest:', profileErr);
            validUserId = null;
          }
        }
      } catch (err) {
        console.warn('Profile check failed in payment create:', err);
      }
    }

    // Insert order — mirrors the existing COD checkout pattern
    const orderData = {
      id: orderId,
      user_id: validUserId,
      status: 'payment_pending',
      subtotal: finalSubtotal,
      shipping: shippingCost,
      total,
      customer_email: email,
      customer_phone: phone,
      shipping_address: shippingAddress,
      payment_method: 'online',
    };

    const { error: orderError } = await supabase
      .from('orders')
      .insert(orderData);

    if (orderError) {
      console.error('Failed to create order:', JSON.stringify(orderError, null, 2));
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    // Insert order items — same schema as existing order_items table
    const orderItems = items.map((item: {
      productId: string;
      name: string;
      price: number;
      image: string;
      color: string;
      size: string;
      quantity: number;
    }) => ({
      order_id: orderId,
      product_id: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      color: item.color,
      size: item.size,
      quantity: item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      console.error('Failed to insert order items:', itemsError);
      return NextResponse.json({ error: 'Failed to create order items' }, { status: 500 });
    }

    // If a loyalty tier one-time discount was applied, record it linked to this order
    if (!testOnly && validUserId && appliedTier && appliedTier.name) {
      await supabase.from('discount_coupons').insert({
        code: `ORDER-${orderId.slice(0, 8).toUpperCase()}`,
        user_id: validUserId,
        discount_percentage: appliedTier.discount_percentage,
        tier_name: appliedTier.name,
        is_used: false,
        expires_at: null,
      });
    }

    // Create Genie payment transaction
    const companyId = process.env.GENIE_MERCHANT_ID;
    if (!companyId) {
      console.error('[Payment] GENIE_MERCHANT_ID not configured');
      return NextResponse.json({ error: 'Payment gateway not configured' }, { status: 500 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    const genieRes = await createGenieTransaction({
      companyId,
      orderId,
      amount: total,
      currency: 'LKR',
      redirectUrl: `${siteUrl}/checkout/callback?orderId=${orderId}`,
      webhookUrl: `${siteUrl}/api/payment/webhook`,
      customerReference: email,
      description: `Chill Co. Order #${orderId.slice(0, 8).toUpperCase()}`,
    });

    const { transactionId, paymentUrl } = genieRes.data;

    // Store the Genie transaction ID on the order
    const db = await paymentDatabase();
    const { error: linkError } = await db
      .from('orders')
      .update({ payment_transaction_id: transactionId })
      .eq('id', orderId)
      .select('id')
      .single();

    if (linkError) {
      console.error('Failed to link Genie transaction to order', linkError.code);
      return NextResponse.json({ error: 'Could not save payment details' }, { status: 500 });
    }

    return NextResponse.json({
      paymentUrl,
      orderId,
      transactionId,
    });

  } catch (error) {
    console.error('Payment create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
