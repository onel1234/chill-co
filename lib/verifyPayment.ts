import { paymentDatabase } from '@/lib/paymentDatabase';
import { paymentTest } from '@/lib/data/paymentTest';
import { getGenieTransactionStatus, lkrToGenieCents } from '@/lib/genie';
import { processFirstPurchaseAffiliateReward } from '@/lib/affiliate';

type PaymentDatabase = Awaited<ReturnType<typeof paymentDatabase>>;

export async function verifyPayment(transactionId?: string, orderId?: string, affiliateCode?: string) {
  if ((!transactionId && !orderId) ||
      (transactionId && typeof transactionId !== 'string') ||
      (orderId && typeof orderId !== 'string')) {
    throw new Error('Invalid payment reference');
  }
  const db = await paymentDatabase();
  let query = db.from('orders')
    .select('id, payment_transaction_id, total, status, user_id, customer_email')
    .eq('payment_method', 'online');
  if (orderId) query = query.eq('id', orderId);
  if (transactionId) query = query.eq('payment_transaction_id', transactionId);
  const { data: order, error } = await query.single();
  if (error || !order?.payment_transaction_id) throw new Error('Payment reference not found');

  const id = order.payment_transaction_id;
  const { data: tx } = await getGenieTransactionStatus(id);
  if ((tx.localId && tx.localId !== order.id) ||
      tx.currency !== 'LKR' || tx.amountCents !== lkrToGenieCents(Number(order.total))) {
    throw new Error('Genie transaction does not match order');
  }

  const paid = ['COMPLETED', 'CONFIRMED', 'SUCCESS'].includes(tx.paymentStatus);
  const failed = ['FAILED', 'CANCELLED', 'CANCELED', 'DECLINED', 'EXPIRED'].includes(tx.paymentStatus);
  const result = { paymentStatus: tx.paymentStatus, orderId: order.id };
  if (!paid && !failed) return { ...result, success: false, pending: true };

  // Only the request that changes the order can issue rewards or send mail.
  const { data: changed, error: updateError } = await db.from('orders')
    .update({ status: paid ? 'confirmed' : 'payment_failed' })
    .eq('id', order.id)
    .eq('payment_transaction_id', id)
    .in('status', paid ? ['payment_pending', 'payment_failed'] : ['payment_pending'])
    .select('id')
    .maybeSingle();
  if (updateError) throw updateError;
  if (!changed) {
    const { data: current, error: readError } = await db.from('orders')
      .select('status').eq('id', order.id).single();
    if (readError) throw readError;
    if (['confirmed', 'processing', 'shipped', 'delivered', 'completed'].includes(current.status)) {
      return { ...result, success: true };
    }
    if (paid || current.status !== 'payment_failed') throw new Error('Order update not saved');
  }
  if (!paid) return { ...result, success: false, pending: false };

  try {
    const pointsEarned = await completeOrder(db, order, affiliateCode);
    return { ...result, success: true, pointsEarned };
  } catch (error) {
    console.error('Confirmed order follow-up failed', order.id, error);
    return { ...result, success: true };
  }
}

async function completeOrder(
  supabase: PaymentDatabase,
  order: { id: string; total: number; user_id: string | null; customer_email: string | null },
  affiliateCode?: string,
) {
  const orderId = order.id;
  // Fetch order items for email and points calculation
  const { data: orderItems } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);

  // Update loyalty points for logged-in users
  let pointsEarned = 0;
  const eligibleItems = orderItems?.filter(item => item.product_id !== paymentTest.id);
  if (order?.user_id && eligibleItems?.length) {
    // Calculate points from order items: 10 points per T-shirt purchased
    pointsEarned = eligibleItems.reduce(
        (sum: number, item: { quantity: number }) => sum + (10 * item.quantity),
        0
    );

    const { data: profile } = await supabase
      .from('profiles')
      .select('loyalty_points, is_loyalty_member')
      .eq('id', order.user_id)
      .single();

    const orderCouponCode = `ORDER-${orderId.slice(0, 8).toUpperCase()}`;
    const { data: orderCoupon } = await supabase
      .from('discount_coupons')
      .select('id, tier_name, discount_percentage')
      .eq('code', orderCouponCode)
      .eq('user_id', order.user_id)
      .maybeSingle();

    const isCulturalistClaim =
      orderCoupon &&
      (orderCoupon.tier_name.toLowerCase() === 'culturalist' ||
        Number(orderCoupon.discount_percentage) >= 100);

    if (isCulturalistClaim) {
      // Points revert back to 0 only when reaching 100 points (Culturalist) and claiming the 100% discount
      await supabase
        .from('profiles')
        .update({ loyalty_points: 0, loyalty_tier: null, is_loyalty_member: true })
        .eq('id', order.user_id);

      await supabase
        .from('discount_coupons')
        .update({ is_used: true, expires_at: new Date().toISOString() })
        .eq('user_id', order.user_id)
        .is('expires_at', null);

      pointsEarned = 0;
    } else {
      if (orderCoupon) {
        await supabase
          .from('discount_coupons')
          .update({ is_used: true, expires_at: null })
          .eq('id', orderCoupon.id);
      }

      if (pointsEarned > 0) {
        const newPoints = Math.min(100, (profile?.loyalty_points || 0) + pointsEarned);

        // Determine the tier based on new points total
        const { data: tiers } = await supabase
          .from('loyalty_tiers')
          .select('name, required_points')
          .lte('required_points', newPoints)
          .order('required_points', { ascending: false })
          .limit(1);

        const newTier =
          tiers && tiers.length > 0
            ? tiers[0].name
            : newPoints >= 100
              ? 'Culturalist'
              : newPoints >= 60
                ? 'Curator'
                : newPoints >= 30
                  ? 'Explorer'
                  : null;

        await supabase
          .from('profiles')
          .update({ loyalty_points: newPoints, loyalty_tier: newTier, is_loyalty_member: true })
          .eq('id', order.user_id);
      }
    }

    // A webhook can win the race before the buyer's browser returns.
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data } = await supabase.auth.admin.getUserById(order.user_id);
      const metadata = data.user?.user_metadata;
      affiliateCode = metadata?.pending_affiliate_code || metadata?.affiliate_code || affiliateCode;
    }
    await processFirstPurchaseAffiliateReward(
      supabase,
      order.user_id,
      orderId,
      affiliateCode
    );
  }

  // Trigger order confirmation email asynchronously
  if (order?.customer_email && orderItems) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    fetch(`${siteUrl}/api/mail/order-confirmation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: order.customer_email,
        orderId,
        items: orderItems,
        total: order.total,
      }),
    }).catch(err => console.error('Failed to trigger order confirmation email:', err));
  }

  return pointsEarned;
}
