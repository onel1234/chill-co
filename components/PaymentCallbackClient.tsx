"use client";

import React, { useEffect, useState, useEffectEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/lib/context/CartContext';
import { useAuth } from '@/lib/context/AuthContext';

export default function PaymentCallbackClient() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();
  const { user, isLoading } = useAuth();
  const transactionId = searchParams.get('transactionId') || searchParams.get('id');
  const reference = searchParams.get('orderId') || searchParams.get('localId');
  const [orderId, setOrderId] = useState(reference);
  const [status, setStatus] = useState<'loading' | 'success' | 'failure' | 'pending' | 'unverified'>('loading');
  const [attempts, setAttempts] = useState(0);
  const [pointsEarned, setPointsEarned] = useState(0);
  const maxAttempts = 10;

  const finishCheckout = useEffectEvent(async () => {
    try {
      await clearCart();
      localStorage.removeItem('affiliate_ref_code');
    } catch (error) {
      console.error('Checkout cleanup failed', error);
    }
  });

  const affiliateCode = user?.user_metadata?.pending_affiliate_code;
  useEffect(() => {
    if (isLoading) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();

    async function check(attempt: number) {
      if (!transactionId && !reference) {
        setStatus('unverified');
        return;
      }
      let code = affiliateCode;
      try {
        code ||= localStorage.getItem('affiliate_ref_code');
      } catch {
        // Storage may be disabled on the return from the gateway.
      }
      try {
        const res = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transactionId, orderId: reference, affiliateCode: code }),
          signal: controller.signal,
        });
        const data = await res.json();
        if (stopped) return;
        if (res.ok && data.success === true) {
          setOrderId(data.orderId);
          setPointsEarned(data.pointsEarned || 0);
          setStatus('success');
          await finishCheckout();
          return;
        }
        if (res.ok && data.success === false && data.pending === false) {
          setStatus('failure');
          return;
        }
      } catch (error) {
        if (stopped) return;
        console.error('Verification unavailable', error);
      }
      if (attempt >= maxAttempts) {
        setStatus('unverified');
        return;
      }
      setStatus('pending');
      setAttempts(attempt);
      timer = setTimeout(() => check(attempt + 1), 3000);
    }

    void check(1);
    return () => {
      stopped = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [transactionId, reference, isLoading, affiliateCode]);

  if (status === 'unverified') {
    return (
      <main className="pt-[120px] pb-section-gap min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <h1 className="font-headline-lg text-headline-lg text-primary uppercase mb-4">Payment not yet verified</h1>
        <p className="max-w-md mb-6">
          Please don&apos;t pay again. Check your orders or contact us if you were charged.
        </p>
        {orderId && <p className="mb-4">Order #{orderId.slice(0, 8).toUpperCase()}</p>}
        {(transactionId || reference) && (
          <button className="bg-primary text-on-primary uppercase py-4 px-8 mb-4" onClick={() => window.location.reload()}>
            Check payment status
          </button>
        )}
        {user && <Link href="/account">View account</Link>}
      </main>
    );
  }

  if (status === 'loading' || status === 'pending') {
    return (
      <main className="pt-[120px] pb-section-gap px-margin-mobile md:px-margin-desktop min-h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mb-6"></div>
        <h1 className="font-headline-lg text-headline-lg text-primary uppercase tracking-tighter mb-4">
          Verifying Payment
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md mb-2">
          {status === 'pending' ? `Still checking... (Attempt ${attempts + 1}/${maxAttempts})` : 'Please wait while we confirm your transaction...'}
        </p>
      </main>
    );
  }

  if (status === 'success') {
    return (
      <main className="pt-[120px] pb-section-gap px-margin-mobile md:px-margin-desktop min-h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
          <span className="material-symbols-outlined text-4xl">check_circle</span>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-primary uppercase tracking-tighter mb-4">Order Confirmed</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md mb-2">
          Thank you for your purchase. Your chill is on the way.
        </p>
        
        {user && pointsEarned > 0 && (
          <div className="bg-primary/5 text-primary border border-primary/20 px-6 py-4 rounded-full inline-block mt-4 mb-6">
            <span className="font-label-caps text-sm uppercase tracking-widest">+ {pointsEarned} Loyalty Points Earned!</span>
          </div>
        )}

        {orderId && (
          <p className="font-label-caps text-label-caps text-on-surface-variant mb-8 mt-2">
            Order #{orderId.slice(0, 8).toUpperCase()}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {user && orderId && (
            <Link
              href={`/account/orders/${orderId}`}
              className="bg-surface-container-low border border-surface-variant text-on-surface font-button-text text-button-text uppercase py-4 px-8 hover:border-primary transition-colors"
            >
              View Order
            </Link>
          )}
          <Link
            href="/shop"
            className="bg-primary text-on-primary font-button-text text-button-text uppercase py-4 px-8 hover:bg-primary-container transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  // failure
  return (
    <main className="pt-[120px] pb-section-gap px-margin-mobile md:px-margin-desktop min-h-[70vh] flex flex-col items-center justify-center text-center">
      <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
        <span className="material-symbols-outlined text-4xl">error</span>
      </div>
      <h1 className="font-headline-lg text-headline-lg text-primary uppercase tracking-tighter mb-4">Payment Failed</h1>
      <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md mb-8">
        The payment provider reported that this payment was unsuccessful.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href="/checkout"
          className="bg-primary text-on-primary font-button-text text-button-text uppercase py-4 px-8 hover:bg-primary-container transition-colors"
        >
          Try Again
        </Link>
      </div>
    </main>
  );
}
