"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/context/CartContext';
import { isTestOrder } from '@/lib/data/paymentTest';
import { useAuth } from '@/lib/context/AuthContext';
import { createClient } from '@/lib/supabase/client';

export default function CheckoutClient() {
  const { items, updateQuantity, removeFromCart, totalPrice, clearCart } = useCart();
  const { user, profile, isLoading: authLoading, refreshProfile } = useAuth();
  const router = useRouter();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  // Shipping cost — starts at 350 fallback, updated live from Royal Express API
  const [shippingCost, setShippingCost] = useState(350);
  const [shippingLoading, setShippingLoading] = useState(false);
  
  // Form State
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState({
    country: 'Sri Lanka',
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    zip: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Loyalty States
  const [availableTiers, setAvailableTiers] = useState<
    {
      id: string;
      name: string;
      discount_percentage: number;
      required_points: number;
    }[]
  >([
    { id: '3', name: 'Culturalist', required_points: 100, discount_percentage: 100 },
    { id: '2', name: 'Curator', required_points: 60, discount_percentage: 50 },
    { id: '1', name: 'Explorer', required_points: 30, discount_percentage: 25 },
  ]);
  const [claimedTiers, setClaimedTiers] = useState<string[]>([]);
  const [appliedTier, setAppliedTier] = useState<{
    id: string;
    name: string;
    discount_percentage: number;
    required_points: number;
  } | null>(null);

  const supabase = createClient();

  useEffect(() => {
    const userEmail = profile?.email || user?.email || (user?.user_metadata?.email as string) || '';
    if (userEmail) {
      setEmail(userEmail);
    }

    const fullName = profile?.full_name || (user?.user_metadata?.full_name as string) || (user?.user_metadata?.name as string) || '';
    if (fullName) {
      const parts = fullName.trim().split(/\s+/);
      const first = parts[0] || '';
      const last = parts.slice(1).join(' ') || '';
      setShippingAddress(prev => ({
        ...prev,
        firstName: prev.firstName || first,
        lastName: prev.lastName || last,
      }));
    }
  }, [profile, user]);

  useEffect(() => {
    const fetchTiers = async () => {
      const { data } = await supabase.from('loyalty_tiers').select('*').order('required_points', { ascending: false });
      if (data && data.length > 0) setAvailableTiers(data);
    };
    fetchTiers();
  }, [supabase]);

  useEffect(() => {
    if (!user) return;
    const currentPts = Math.min(100, profile?.loyalty_points || 0);
    const storageKey = `chill_co_claimed_tiers_${user.id}`;

    let localClaimed: string[] = [];
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) localClaimed = parsed;
        }
      } catch {
        // Ignore storage errors
      }
    }

    if (currentPts === 0 && typeof window !== 'undefined') {
      localStorage.removeItem(storageKey);
      localClaimed = [];
    }

    supabase
      .from('discount_coupons')
      .select('tier_name')
      .eq('user_id', user.id)
      .eq('is_used', true)
      .is('expires_at', null)
      .then(({ data }) => {
        const dbClaimed = Array.isArray(data)
          ? data.map((row: { tier_name: string }) => row.tier_name)
          : [];
        const combined = Array.from(new Set([...localClaimed, ...dbClaimed]));
        setClaimedTiers(combined);
      });
  }, [user, profile?.loyalty_points, supabase]);

  // Free shipping over Rs. 15,000 — otherwise use Royal Express live rate
  const testOnly = isTestOrder(items);
  const effectiveShippingCost = testOnly || totalPrice >= 15000 || items.length === 0 ? 0 : shippingCost;

  // Apply discount from selected loyalty tier
  const discountAmount = !testOnly && appliedTier
    ? totalPrice * (appliedTier.discount_percentage / 100)
    : 0;

  const orderTotal = totalPrice - discountAmount + effectiveShippingCost;

  // Fetch live shipping cost from Royal Express whenever the city changes
  const fetchShippingCost = useCallback(async (city: string, state: string) => {
    if (!city || city.trim().length < 2) return;
    setShippingLoading(true);
    try {
      const params = new URLSearchParams({ city: city.trim(), state: state.trim() });
      const res = await fetch(`/api/shipping/cost?${params}`);
      if (res.ok) {
        const data = await res.json();
        if (typeof data.cost === 'number') {
          setShippingCost(data.cost);
        }
      }
    } catch (err) {
      console.warn('[Shipping] Could not fetch rate, using fallback:', err);
    } finally {
      setShippingLoading(false);
    }
  }, []);

  // Debounce: wait 700ms after the user stops typing city before calling API
  useEffect(() => {
    if (testOnly) return;
    const timer = setTimeout(() => {
      fetchShippingCost(shippingAddress.city, shippingAddress.state);
    }, 700);
    return () => clearTimeout(timer);
  }, [shippingAddress.city, shippingAddress.state, fetchShippingCost, testOnly]);

  // Calculate points earned for this order (each T-shirt earns 10 points)
  const pointsEarned = items.reduce((sum, item) => sum + (item.loyaltyPoints ?? 10) * item.quantity, 0);

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateCheckoutForm = () => {
    const nextErrors: Record<string, string> = {};
    const trimmedEmail = email.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const trimmedFirst = shippingAddress.firstName.trim();
    const trimmedLast = shippingAddress.lastName.trim();
    const trimmedAddress = shippingAddress.address.trim();
    const trimmedCity = shippingAddress.city.trim();
    const trimmedDistrict = shippingAddress.state.trim();
    const trimmedZip = shippingAddress.zip.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!phoneDigits || phoneDigits.length < 9 || phoneDigits.length > 15) {
      nextErrors.phone = 'Please enter a valid phone number (9–15 digits).';
    }
    if (!trimmedFirst) {
      nextErrors.firstName = 'First name is required.';
    } else if (/\d/.test(trimmedFirst)) {
      nextErrors.firstName = 'First name cannot contain numbers.';
    }
    if (!trimmedLast) {
      nextErrors.lastName = 'Last name is required.';
    } else if (/\d/.test(trimmedLast)) {
      nextErrors.lastName = 'Last name cannot contain numbers.';
    }
    if (trimmedAddress.length < 5) {
      nextErrors.address = 'Please enter a valid street address.';
    }
    if (trimmedCity.length < 2 || /^\d+$/.test(trimmedCity)) {
      nextErrors.city = 'Please enter a valid city.';
    }
    if (trimmedDistrict.length < 2 || /^\d+$/.test(trimmedDistrict)) {
      nextErrors.state = 'Please enter a valid district.';
    }
    if (!/^\d{4,10}$/.test(trimmedZip)) {
      nextErrors.zip = 'Please enter a valid numeric ZIP code (4–10 digits).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleProceedToCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/account/signup?redirect=/checkout');
      return;
    }
    if (!validateCheckoutForm()) {
      return;
    }
    setStep(2);
  };

  const handleCashOnDelivery = async () => {
    if (!user) {
      router.push('/account/signup?redirect=/checkout');
      return;
    }
    setIsProcessing(true);

    const generatedOrderId = crypto.randomUUID();

    // Ensure user profile exists in profiles table before inserting order
    // and read existingPoints BEFORE order_items insert so DB triggers don't double-count
    let resolvedUserId: string | null = user?.id || null;
    let existingPoints = Math.min(100, profile?.loyalty_points || 0);
    if (user) {
      try {
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id, loyalty_points')
          .eq('id', user.id)
          .maybeSingle();

        if (existingProfile && typeof existingProfile.loyalty_points === 'number') {
          existingPoints = Math.min(100, existingProfile.loyalty_points);
        }

        if (!existingProfile) {
          const { error: profileCreateError } = await supabase
            .from('profiles')
            .upsert({
              id: user.id,
              email: user.email || email,
              full_name: profile?.full_name || (user.user_metadata?.full_name as string) || (user.user_metadata?.name as string) || null,
              avatar_url: profile?.avatar_url || (user.user_metadata?.avatar_url as string) || (user.user_metadata?.picture as string) || null,
              is_loyalty_member: true,
            });

          if (profileCreateError) {
            console.warn('Could not auto-create profile, proceeding with guest user_id:', profileCreateError);
            resolvedUserId = null;
          }
        }
      } catch (err) {
        console.warn('Profile check failed:', err);
      }
    }

    const orderData = {
      id: generatedOrderId,
      user_id: resolvedUserId,
      status: 'pending',
      payment_method: 'cod',
      subtotal: totalPrice - discountAmount,
      shipping: effectiveShippingCost,
      total: orderTotal,
      customer_email: email,
      customer_phone: phone,
      shipping_address: shippingAddress
    };

    let { error: orderError } = await supabase
      .from('orders')
      .insert(orderData);

    // If foreign key constraint failed (e.g. missing profile row in database),
    // retry with user_id = null so the order is safely saved in the table
    if (orderError && (orderError.code === '23503' || orderError.message?.toLowerCase().includes('foreign key'))) {
      console.warn('Foreign key violation on user_id, retrying order insertion as guest:', orderError);
      orderData.user_id = null;
      const retryRes = await supabase
        .from('orders')
        .insert(orderData);
      orderError = retryRes.error;
    }

    if (orderError) {
      console.error('Failed to create order:', JSON.stringify(orderError, null, 2));
      alert(`Could not create order: ${orderError.message || 'Please try again.'}`);
      setIsProcessing(false);
      return;
    }

    const orderItems = items.map((item) => ({
      order_id: generatedOrderId,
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
    }

    if (!itemsError) {
      await fetch('/api/mail/order-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: generatedOrderId }),
      }).then(response => {
        if (!response.ok) console.error('Order notification failed', response.status);
      }).catch(error => console.error('Order notification failed', error));
    }

    // Update Loyalty Points & One-Time Tier Discount Claim for logged in members
    if (user) {
      const storageKey = `chill_co_claimed_tiers_${user.id}`;
      const isCulturalistClaim =
        appliedTier &&
        (appliedTier.name.toLowerCase() === 'culturalist' ||
          appliedTier.required_points >= 100 ||
          appliedTier.discount_percentage >= 100);

      let newTotalPoints = Math.min(100, existingPoints + pointsEarned);
      let newTier: string | null = null;

      if (isCulturalistClaim) {
        // Points revert back to 0 only when you reach 100 points (Culturalist) and claim the 100% discount
        newTotalPoints = 0;
        newTier = null;

        await supabase
          .from('discount_coupons')
          .update({ expires_at: new Date().toISOString() })
          .eq('user_id', user.id)
          .is('expires_at', null);

        if (typeof window !== 'undefined') {
          localStorage.removeItem(storageKey);
        }
        setClaimedTiers([]);
      } else {
        // Points do NOT revert to 0 when claiming Explorer (25%) or Curator (50%)
        if (appliedTier) {
          const updatedClaimed = Array.from(new Set([...claimedTiers, appliedTier.name]));
          setClaimedTiers(updatedClaimed);
          if (typeof window !== 'undefined') {
            localStorage.setItem(storageKey, JSON.stringify(updatedClaimed));
          }
          await supabase.from('discount_coupons').insert({
            code: `TIER-${appliedTier.name.toUpperCase()}-${generatedOrderId.slice(0, 8).toUpperCase()}`,
            user_id: user.id,
            discount_percentage: appliedTier.discount_percentage,
            tier_name: appliedTier.name,
            is_used: true,
            expires_at: null,
          });
        }

        // Determine the tier based on new points total
        const { data: tierData } = await supabase
          .from('loyalty_tiers')
          .select('name, required_points')
          .lte('required_points', newTotalPoints)
          .order('required_points', { ascending: false })
          .limit(1);

        newTier =
          tierData && tierData.length > 0
            ? tierData[0].name
            : newTotalPoints >= 100
              ? 'Culturalist'
              : newTotalPoints >= 60
                ? 'Curator'
                : newTotalPoints >= 30
                  ? 'Explorer'
                  : null;
      }

      await supabase
        .from('profiles')
        .update({
          loyalty_points: newTotalPoints,
          loyalty_tier: newTier,
          is_loyalty_member: true
        })
        .eq('id', user.id);

      // Process one-time 5-point affiliate reward on referred user's first purchase
      try {
        const fallbackAffiliateCode =
          (user.user_metadata?.pending_affiliate_code as string | undefined) ||
          (typeof window !== 'undefined' ? localStorage.getItem('affiliate_ref_code') : null);
        await fetch('/api/affiliate/reward-first-purchase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: generatedOrderId,
            affiliateCode: fallbackAffiliateCode,
          }),
        });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('affiliate_ref_code');
        }
      } catch (affErr) {
        console.warn('Could not process first-purchase affiliate reward:', affErr);
      }

      await refreshProfile();
    }

    setOrderId(generatedOrderId);
    await clearCart();
    setIsProcessing(false);
    setIsSuccess(true);
  };

  const handleWhatsAppInquiry = () => {
    const waNumber = "94758441413";
    
    let message = `*NEW ORDER INQUIRY*\n\n`;
    message += `*Customer Details*\n`;
    message += `Name: ${shippingAddress.firstName} ${shippingAddress.lastName}\n`;
    message += `Email: ${email}\n`;
    message += `Phone: ${phone}\n\n`;
    
    message += `*Shipping Address*\n`;
    message += `${shippingAddress.address} ${shippingAddress.apartment ? shippingAddress.apartment + ' ' : ''}\n`;
    message += `${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zip}\n`;
    message += `${shippingAddress.country}\n\n`;
    
    message += `*Order Items*\n`;
    items.forEach(item => {
      message += `- ${item.quantity}x ${item.name} (${item.color}, ${item.size}) - Rs. ${(item.price * item.quantity).toLocaleString('en-LK')}\n`;
    });
    
    message += `\n*Totals*\n`;
    message += `Subtotal: Rs. ${(totalPrice - discountAmount).toLocaleString('en-LK')}\n`;
    message += `Shipping: ${effectiveShippingCost === 0 ? 'Free' : `Rs. ${effectiveShippingCost.toLocaleString('en-LK')}`}\n`;
    message += `*Total: Rs. ${orderTotal.toLocaleString('en-LK')}*`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${waNumber}?text=${encodedMessage}`, '_blank');
  };

  const handleOnlinePayment = async () => {
    if (!user) {
      router.push('/account/signup?redirect=/checkout');
      return;
    }
    setIsProcessing(true);
    try {
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          email,
          phone,
          shippingAddress,
          appliedTier: testOnly ? null : appliedTier,
          discountAmount,
          userId: user.id,
          totalPrice,
          shippingCost,
          orderTotal
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Payment creation failed');
      }

      if (!testOnly && user && appliedTier && typeof window !== 'undefined') {
        const storageKey = `chill_co_claimed_tiers_${user.id}`;
        const isCulturalistClaim =
          appliedTier.name.toLowerCase() === 'culturalist' ||
          appliedTier.required_points >= 100 ||
          appliedTier.discount_percentage >= 100;
        if (isCulturalistClaim) {
          localStorage.removeItem(storageKey);
        } else {
          const updatedClaimed = Array.from(new Set([...claimedTiers, appliedTier.name]));
          localStorage.setItem(storageKey, JSON.stringify(updatedClaimed));
        }
      }
      
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        throw new Error('No payment URL received');
      }
    } catch (error) {
      console.error('Online payment error:', error);
      alert(error instanceof Error ? error.message : 'Failed to initiate payment');
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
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

  return (
    <main className="pt-[120px] pb-section-gap px-margin-mobile md:px-margin-desktop max-w-7xl mx-auto min-h-screen">
      <h1 className="font-headline-lg text-headline-lg text-primary uppercase tracking-tighter mb-stack-lg border-b border-surface-variant pb-stack-md">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left Column: Account Gate or Form / Payment Options */}
        <div className="lg:col-span-7 flex flex-col gap-stack-lg">
          {authLoading ? (
            <div className="bg-surface-container-lowest border border-surface-variant p-12 flex flex-col items-center justify-center text-center">
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mb-4" />
              <p className="font-body-md text-sm text-on-surface-variant">Checking your account status...</p>
            </div>
          ) : !user ? (
            <section className="bg-surface-container-lowest border border-surface-variant p-8 md:p-10 space-y-6">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-3xl">lock</span>
              </div>
              <div className="space-y-2">
                <h2 className="font-headline-sm text-headline-sm uppercase text-on-surface">
                  Account Required to Purchase
                </h2>
                <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                  Guest checkout is disabled. To make a purchase, please create an account first.
                  When creating your account, you will have the option to enter an affiliate / referral code.
                </p>
              </div>
              <div className="p-4 bg-primary/5 border border-primary/20 flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-lg mt-0.5">card_giftcard</span>
                <p className="font-body-md text-xs text-on-surface">
                  <strong>Have an affiliate code?</strong> Enter it during account creation. Your bag items will be saved automatically.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  href="/account/signup?redirect=/checkout"
                  className="flex-1 bg-primary text-on-primary font-button-text text-button-text uppercase py-4 px-6 hover:bg-primary-container transition-colors flex items-center justify-center gap-2 text-center"
                >
                  Create Account
                  <span className="material-symbols-outlined text-[18px]">person_add</span>
                </Link>
                <Link
                  href="/account/login?redirect=/checkout"
                  className="flex-1 bg-surface-container-low border border-surface-variant text-on-surface font-button-text text-button-text uppercase py-4 px-6 hover:border-primary transition-colors flex items-center justify-center gap-2 text-center"
                >
                  Sign In
                  <span className="material-symbols-outlined text-[18px]">login</span>
                </Link>
              </div>
            </section>
          ) : step === 1 ? (
            <form onSubmit={handleProceedToCheckout} noValidate className="space-y-stack-lg">
              {/* Contact Information */}
              <section>
                <h2 className="font-headline-sm text-headline-sm uppercase mb-4">Contact Information</h2>
                <div className="space-y-4">
                  <div>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="Email"
                      aria-invalid={Boolean(errors.email)}
                      className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.email ? 'border-error' : 'border-surface-variant'}`}
                    />
                    {errors.email && <p className="mt-1.5 text-xs text-error font-body-md">{errors.email}</p>}
                  </div>
                  <div>
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      maxLength={18}
                      value={phone}
                      onChange={(e) => {
                        const sanitized = e.target.value.replace(/(?!^\+)[^\d\s-]/g, '');
                        setPhone(sanitized);
                        clearFieldError('phone');
                      }}
                      placeholder="Phone Number"
                      aria-invalid={Boolean(errors.phone)}
                      className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.phone ? 'border-error' : 'border-surface-variant'}`}
                    />
                    {errors.phone && <p className="mt-1.5 text-xs text-error font-body-md">{errors.phone}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="newsletter" className="w-4 h-4 accent-primary" />
                    <label htmlFor="newsletter" className="font-body-md text-sm text-on-surface-variant">Email me with news and offers</label>
                  </div>
                </div>
              </section>

              {/* Shipping Address */}
              <section>
                <h2 className="font-headline-sm text-headline-sm uppercase mb-4">Shipping Address</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input 
                      required 
                      type="text" 
                      value={shippingAddress.firstName}
                      onChange={(e) => {
                        setShippingAddress({...shippingAddress, firstName: e.target.value});
                        clearFieldError('firstName');
                      }}
                      placeholder="First name" 
                      aria-invalid={Boolean(errors.firstName)}
                      className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.firstName ? 'border-error' : 'border-surface-variant'}`} 
                    />
                    {errors.firstName && <p className="mt-1.5 text-xs text-error font-body-md">{errors.firstName}</p>}
                  </div>
                  <div>
                    <input 
                      required 
                      type="text" 
                      value={shippingAddress.lastName}
                      onChange={(e) => {
                        setShippingAddress({...shippingAddress, lastName: e.target.value});
                        clearFieldError('lastName');
                      }}
                      placeholder="Last name" 
                      aria-invalid={Boolean(errors.lastName)}
                      className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.lastName ? 'border-error' : 'border-surface-variant'}`} 
                    />
                    {errors.lastName && <p className="mt-1.5 text-xs text-error font-body-md">{errors.lastName}</p>}
                  </div>
                  <div className="col-span-2">
                    <input 
                      required 
                      type="text" 
                      value={shippingAddress.address}
                      onChange={(e) => {
                        setShippingAddress({...shippingAddress, address: e.target.value});
                        clearFieldError('address');
                      }}
                      placeholder="Address" 
                      aria-invalid={Boolean(errors.address)}
                      className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.address ? 'border-error' : 'border-surface-variant'}`} 
                    />
                    {errors.address && <p className="mt-1.5 text-xs text-error font-body-md">{errors.address}</p>}
                  </div>
                  <div className="col-span-2">
                    <input 
                      type="text" 
                      value={shippingAddress.apartment}
                      onChange={(e) => setShippingAddress({...shippingAddress, apartment: e.target.value})}
                      placeholder="Apartment, suite, etc. (optional)" 
                      className="w-full bg-surface-container-low border border-surface-variant p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" 
                    />
                  </div>
                  <div>
                    <input 
                      required 
                      type="text" 
                      value={shippingAddress.city}
                      onChange={(e) => {
                        setShippingAddress({...shippingAddress, city: e.target.value});
                        clearFieldError('city');
                      }}
                      placeholder="City" 
                      aria-invalid={Boolean(errors.city)}
                      className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.city ? 'border-error' : 'border-surface-variant'}`} 
                    />
                    {errors.city && <p className="mt-1.5 text-xs text-error font-body-md">{errors.city}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <input 
                        required 
                        type="text" 
                        value={shippingAddress.state}
                        onChange={(e) => {
                          setShippingAddress({...shippingAddress, state: e.target.value});
                          clearFieldError('state');
                        }}
                        placeholder="District" 
                        aria-invalid={Boolean(errors.state)}
                        className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.state ? 'border-error' : 'border-surface-variant'}`} 
                      />
                      {errors.state && <p className="mt-1.5 text-xs text-error font-body-md">{errors.state}</p>}
                    </div>
                    <div>
                      <input 
                        required 
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        value={shippingAddress.zip}
                        onChange={(e) => {
                          const numericOnly = e.target.value.replace(/\D/g, '');
                          setShippingAddress({...shippingAddress, zip: numericOnly});
                          clearFieldError('zip');
                        }}
                        placeholder="ZIP code" 
                        aria-invalid={Boolean(errors.zip)}
                        className={`w-full bg-surface-container-low border p-4 font-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${errors.zip ? 'border-error' : 'border-surface-variant'}`} 
                      />
                      {errors.zip && <p className="mt-1.5 text-xs text-error font-body-md">{errors.zip}</p>}
                    </div>
                  </div>
                </div>
              </section>

              <button
                type="submit"
                disabled={items.length === 0}
                className="w-full bg-primary text-on-primary font-button-text text-button-text uppercase py-5 hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
                Proceed to Checkout
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </form>
          ) : (
            <div className="space-y-stack-lg">
              <section className="bg-surface-container-lowest border border-surface-variant p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-headline-sm text-headline-sm uppercase">Review Details</h2>
                  <button onClick={() => setStep(1)} className="text-primary underline text-sm uppercase font-label-caps">Edit</button>
                </div>
                <div className="space-y-2 font-body-md text-sm text-on-surface-variant">
                  <p><strong>Contact:</strong> {email} | {phone}</p>
                  <p><strong>Ship to:</strong> {shippingAddress.firstName} {shippingAddress.lastName}</p>
                  <p>{shippingAddress.address} {shippingAddress.apartment}</p>
                  <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}, {shippingAddress.country}</p>
                </div>
              </section>

              <section>
                <h2 className="font-headline-sm text-headline-sm uppercase mb-4">Payment Method</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={handleCashOnDelivery}
                    disabled={isProcessing || testOnly}
                    className="flex flex-col items-center justify-center p-6 border-2 border-primary bg-primary/5 hover:bg-primary/10 transition-colors disabled:opacity-50 gap-2"
                  >
                    <span className="material-symbols-outlined text-4xl text-primary">local_shipping</span>
                    <span className="font-button-text text-button-text uppercase text-primary">Cash on Delivery</span>
                    {isProcessing && <span className="text-xs">Processing...</span>}
                  </button>

                  <button
                    onClick={handleOnlinePayment}
                    disabled={isProcessing}
                    className="flex flex-col items-center justify-center p-6 border-2 border-[#0b6fcc] bg-[#0b6fcc]/5 hover:bg-[#0b6fcc]/10 transition-colors disabled:opacity-50 gap-2"
                  >
                    <span className="material-symbols-outlined text-4xl text-[#0b6fcc]">credit_card</span>
                    <span className="font-button-text text-button-text uppercase text-[#0b6fcc]">Pay Online</span>
                    {isProcessing && <span className="text-xs text-[#0b6fcc]">Processing...</span>}
                  </button>

                  <button
                    onClick={handleWhatsAppInquiry}
                    disabled={isProcessing}
                    className="flex flex-col items-center justify-center p-6 border-2 border-[#25D366] bg-[#25D366]/5 hover:bg-[#25D366]/10 transition-colors disabled:opacity-50 gap-2"
                  >
                    <svg className="w-10 h-10 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12.031 0C5.385 0 0 5.386 0 12.03c0 2.128.552 4.195 1.6 6.012L.156 23.366l5.46-1.433a11.96 11.96 0 006.415 1.84h.005c6.645 0 12.031-5.387 12.031-12.034C24.067 5.385 18.675 0 12.031 0zm0 21.782h-.005a9.92 9.92 0 01-5.068-1.385l-.364-.216-3.77.99.998-3.682-.236-.375A9.962 9.962 0 012.062 12.03c0-5.508 4.484-9.992 9.97-9.992s9.968 4.484 9.968 9.992-4.485 9.99-9.969 9.99zm5.474-7.483c-.3-.15-1.776-.877-2.052-.977-.275-.1-.475-.15-.675.15-.2.3-.775.977-.95 1.176-.175.2-.35.226-.65.076-.3-.15-1.268-.467-2.417-1.49-.893-.794-1.496-1.776-1.67-2.076-.176-.3-.018-.462.132-.612.135-.135.3-.35.45-.525.15-.175.2-.3.3-.5.1-.2.05-.375-.025-.525-.075-.15-.675-1.626-.925-2.226-.24-.585-.487-.506-.675-.515-.175-.01-.375-.01-.575-.01s-.525.075-.8.375c-.275.3-1.05 1.026-1.05 2.502s1.075 2.898 1.225 3.098c.15.2 2.115 3.226 5.115 4.526.714.31 1.272.495 1.706.635.717.228 1.368.196 1.884.119.58-.087 1.776-.726 2.026-1.426.25-.7.25-1.302.175-1.426-.075-.125-.275-.2-.575-.35z"/>
                    </svg>
                    <span className="font-button-text text-button-text uppercase text-[#25D366]">Inquire on WhatsApp</span>
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 mt-stack-xl lg:mt-0">
          <div className="bg-surface-container-low p-stack-lg border border-surface-variant sticky top-[120px]">
            <h2 className="font-headline-sm text-headline-sm uppercase mb-stack-md border-b border-surface-variant pb-4">Order Summary</h2>
            
            {items.length === 0 ? (
              <div className="py-8 text-center text-on-surface-variant">
                <p>Your bag is empty.</p>
                <Link href="/shop" className="text-primary underline mt-2 inline-block font-label-caps uppercase">Continue Shopping</Link>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Items */}
                <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 scrollbar-hide">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="relative w-20 h-24 flex-shrink-0 bg-surface">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        <span className="absolute -top-2 -right-2 bg-on-surface text-surface text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 flex flex-col">
                        <h3 className="font-body-md text-sm font-medium uppercase leading-tight">{item.name}</h3>
                        <p className="font-body-md text-xs text-on-surface-variant mt-1">{item.color} / {item.size}</p>
                        {step === 1 && (
                          <div className="mt-auto flex justify-between items-center">
                            <div className="flex border border-surface-variant items-center">
                              <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2 py-1 text-on-surface-variant hover:text-primary">-</button>
                              <span className="px-2 text-xs">{item.quantity}</span>
                              <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2 py-1 text-on-surface-variant hover:text-primary">+</button>
                            </div>
                            <button type="button" onClick={() => removeFromCart(item.id)} className="text-xs text-tertiary underline">Remove</button>
                          </div>
                        )}
                      </div>
                      <div className="text-sm font-medium">
                        Rs. {(item.price * item.quantity).toLocaleString('en-LK')}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Loyalty Discount Section */}
                {!testOnly && step === 1 && user && availableTiers.length > 0 && (
                  <div className="border border-surface-variant p-4 bg-surface-container-lowest">
                    <p className="font-headline-sm text-xs uppercase tracking-wider text-on-surface mb-3 flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm text-primary">loyalty</span>
                      Loyalty Rewards
                    </p>
                    {appliedTier ? (
                      <div className="flex items-center justify-between bg-primary/5 border border-primary/30 px-3 py-2">
                        <div>
                          <p className="font-mono text-sm font-bold text-primary tracking-wider">{appliedTier.name} One-Time Discount Applied</p>
                          <p className="font-label-caps text-[10px] text-secondary uppercase tracking-wider mt-0.5">
                            {appliedTier.name.toLowerCase() === 'culturalist' || appliedTier.required_points >= 100 || appliedTier.discount_percentage >= 100
                              ? `${appliedTier.discount_percentage}% OFF (100 pts Culturalist reward — points reset to 0 after order)`
                              : `${appliedTier.discount_percentage}% OFF (One-time discount — points do not reset)`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAppliedTier(null)}
                          className="text-on-surface-variant hover:text-error transition-colors"
                        >
                          <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {(() => {
                          const currentPts = Math.min(100, profile?.loyalty_points || 0);
                          const tiersDesc = [...availableTiers].sort((a, b) => b.required_points - a.required_points);
                          const tiersAsc = [...availableTiers].sort((a, b) => a.required_points - b.required_points);

                          const validClaimed = claimedTiers.filter((tierName) => {
                            const t = tiersAsc.find(item => item.name.toLowerCase() === tierName.toLowerCase());
                            return t ? currentPts >= t.required_points : false;
                          });

                          const eligibleTiers = tiersDesc.filter(
                            t =>
                              currentPts >= t.required_points &&
                              !validClaimed.some(c => c.toLowerCase() === t.name.toLowerCase())
                          );

                          const nextTier = tiersAsc.find(t => currentPts < t.required_points);

                          return (
                            <>
                              <p className="text-xs text-on-surface-variant">
                                You have <span className="font-bold text-primary">{currentPts}</span> / 100 points.
                              </p>
                              {eligibleTiers.length > 0 ? (
                                <div className="flex flex-col gap-2">
                                  {eligibleTiers.map((tier) => (
                                    <button
                                      key={tier.id || tier.name}
                                      type="button"
                                      onClick={() => setAppliedTier(tier)}
                                      className="bg-primary text-on-primary font-button-text text-xs uppercase tracking-widest py-2 px-4 hover:opacity-90 transition-opacity flex justify-center w-full"
                                    >
                                      Claim {tier.name} One-Time Discount (-{tier.discount_percentage}%)
                                    </button>
                                  ))}
                                </div>
                              ) : nextTier ? (
                                <p className="text-xs text-on-surface-variant">
                                  {validClaimed.length > 0 && (
                                    <span className="block mb-1 text-primary/80 font-medium">
                                      ✓ {validClaimed.join(', ')} one-time discount claimed.
                                    </span>
                                  )}
                                  Earn <span className="font-bold text-primary">{nextTier.required_points - currentPts}</span> more points to unlock the one-time {nextTier.name} ({nextTier.discount_percentage}% OFF) discount.
                                </p>
                              ) : null}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}

                {/* Totals */}
                <div className="border-t border-surface-variant pt-6 space-y-4">
                  <div className="flex justify-between font-body-md text-on-surface-variant">
                    <span>Subtotal</span>
                    <span>Rs. {totalPrice.toLocaleString('en-LK')}</span>
                  </div>
                  {appliedTier && discountAmount > 0 && (
                    <div className="flex justify-between font-body-md text-secondary">
                      <span>Loyalty Discount (-{appliedTier.discount_percentage}%)</span>
                      <span>-Rs. {discountAmount.toLocaleString('en-LK')}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-body-md text-on-surface-variant">
                    <span>Shipping</span>
                    <span>
                      {shippingLoading ? (
                        <span className="inline-flex items-center gap-1 text-xs text-on-surface-variant animate-pulse">
                          Calculating...
                        </span>
                      ) : effectiveShippingCost === 0 ? (
                        'Free'
                      ) : (
                        `Rs. ${effectiveShippingCost.toLocaleString('en-LK')}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-headline-sm text-headline-sm uppercase pt-4 border-t border-surface-variant">
                    <span>Total</span>
                    <span>Rs. {orderTotal.toLocaleString('en-LK')}</span>
                  </div>
                </div>

                {/* Points Earned Predictor */}
                {user && pointsEarned > 0 && (
                  <div className="text-center border-t border-surface-variant pt-4">
                    <p className="font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">
                      {appliedTier && (appliedTier.name.toLowerCase() === 'culturalist' || appliedTier.required_points >= 100 || appliedTier.discount_percentage >= 100) ? (
                        <>Culturalist 100% discount applied — points reset to <span className="text-primary font-bold">0</span></>
                      ) : (
                        <>You will earn <span className="text-primary font-bold">{pointsEarned}</span> points</>
                      )}
                    </p>
                  </div>
                )}

              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
