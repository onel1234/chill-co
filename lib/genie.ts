// Genie Business (Dialog Pay) API integration.
//
// Authentication: Authorization: <appKey>  (NO "Bearer" prefix)
//   Also send x-api-key: <appKey> for AWS API Gateway usage plan.
//
// Endpoints (v2.0):
//   Create transaction : POST /public/transactions
//   Get status         : GET  /public/transactions/{transactionId}
//
// The request body must include:
//   apiVersion      : "2.0"
//   companyId       : your merchant / company ID
//   localId         : your internal order ID (maps to orderId)
//   amount          : integer cents in Genie's API
//   currency        : "LKR"
//   redirectUrl     : where user lands after payment
//   webhook         : server-side callback URL (optional)
//   customerReference: free-text customer identifier (optional)

const GENIE_API_VERSION = '2.0';

// Storefront and Supabase amounts are in rupees. Genie uses cents in both directions.
export function lkrToGenieCents(rupees: number): number {
  const cents = Math.round(rupees * 100);
  if (!Number.isSafeInteger(cents) || cents <= 0) {
    throw new Error('Invalid Genie payment amount');
  }
  return cents;
}

function getBaseUrl(): string {
  const env = process.env.GENIE_ENV;
  if (env === 'sandbox' || env === 'uat') {
    return 'https://api.uat.geniebiz.lk';
  }
  return 'https://api.geniebiz.lk';
}

function getAuthHeaders(): HeadersInit {
  const appKey = process.env.GENIE_APP_KEY;
  if (!appKey) {
    throw new Error('GENIE_APP_KEY is not configured');
  }
  return {
    'Content-Type': 'application/json',
    // Genie uses the raw App Key directly — no "Bearer" prefix
    'Authorization': appKey,
    'x-api-key': appKey,
  };
}

interface GenieTransactionParams {
  companyId: string;
  orderId: string;      // becomes localId in the Genie payload
  amount: number; // LKR
  currency: 'LKR';
  redirectUrl: string;
  webhookUrl?: string;
  customerReference?: string;
  description?: string;
}

interface GenieStatusResponse {
  transactionId: string;
  localId: string;
  paymentStatus: string;
  amountCents: number;
  currency: string;
}

export async function createGenieTransaction(
  params: GenieTransactionParams
): Promise<{ status: string; data: { transactionId: string; orderId: string; paymentUrl: string; expiresAt: string } }> {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/public/transactions`;

  const payload = {
    apiVersion: GENIE_API_VERSION,
    companyId: params.companyId,
    localId: params.orderId,
    amount: lkrToGenieCents(params.amount),
    currency: params.currency,
    redirectUrl: params.redirectUrl,
    ...(params.webhookUrl ? { webhook: params.webhookUrl } : {}),
    ...(params.customerReference ? { customerReference: params.customerReference } : {}),
    ...(params.description ? { description: params.description } : {}),
  };

  console.log('[Genie] Creating transaction at:', url);
  console.log('[Genie] Payload:', JSON.stringify(payload));

  const response = await fetch(url, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const responseText = await response.text();
  console.log('[Genie] Create response status:', response.status);
  console.log('[Genie] Create response body:', responseText);

  if (!response.ok) {
    throw new Error(
      `Genie createTransaction failed: ${response.status} ${responseText}`
    );
  }

  let raw: Record<string, any>;
  try {
    raw = JSON.parse(responseText);
  } catch {
    throw new Error(`Genie createTransaction: invalid JSON response: ${responseText}`);
  }

  console.log('[Genie] Parsed create response keys:', Object.keys(raw));

  // Genie returns a flat transaction object — extract id and payment URL
  // defensively across known field name variants.
  const transactionId: string =
    raw.transactionId ??
    raw.id ??
    raw._id ??
    raw.txnId ??
    null;

  const paymentUrl: string =
    raw.paymentUrl ??
    raw.checkoutUrl ??
    raw.paymentLink ??
    raw.url ??
    raw.links?.payment ??
    raw.links?.checkout ??
    null;

  const expiresAt: string = raw.expires ?? raw.expiresAt ?? raw.expiry ?? raw.expireAt ?? '';

  if (!transactionId) {
    throw new Error(
      `Genie createTransaction: cannot find transaction ID in response. Keys: ${Object.keys(raw).join(', ')}. Body: ${responseText.slice(0, 300)}`
    );
  }

  if (!paymentUrl) {
    throw new Error(
      `Genie createTransaction: cannot find payment URL in response. Keys: ${Object.keys(raw).join(', ')}. Body: ${responseText.slice(0, 300)}`
    );
  }

  return {
    status: 'SUCCESS',
    data: {
      transactionId,
      orderId: raw.localId ?? params.orderId,
      paymentUrl,
      expiresAt,
    },
  };
}

export async function getGenieTransactionStatus(
  transactionId: string
): Promise<{ status: string; data: GenieStatusResponse }> {
  if (!/^[a-zA-Z0-9_-]+$/.test(transactionId)) throw new Error('Invalid transaction ID');
  const response = await fetch(`${getBaseUrl()}/public/transactions/${transactionId}`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Genie status request failed (${response.status})`);

  const body = await response.json();
  const transactions = body?.transactions ?? body?.data ?? body;
  const idOf = (item: Record<string, unknown>) =>
    item?.transactionId ?? item?.id ?? item?._id ?? item?.txnId;
  const raw = Array.isArray(transactions)
    ? transactions.find(item => idOf(item) === transactionId)
    : transactions;
  if (!raw || (idOf(raw) != null && idOf(raw) !== transactionId)) {
    throw new Error('Unexpected Genie transaction');
  }

  return {
    status: 'SUCCESS',
    data: {
      transactionId,
      localId: raw.localId ?? raw.orderId ?? '',
      paymentStatus: String(raw.state ?? raw.paymentStatus ?? raw.status ?? 'UNKNOWN').trim().toUpperCase(),
      amountCents: Number(raw.amount),
      currency: raw.currency,
    },
  };
}
