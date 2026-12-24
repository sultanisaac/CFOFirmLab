function cleanEnv(val) {
  return String(val || '')
    .trim()
    .replace(/^["']|["']$/g, '');
}

function readHeader(req, name) {
  if (!req || !req.headers) return '';
  if (typeof req.headers.get === 'function') {
    return req.headers.get(name) || '';
  }
  return String(req.headers[name.toLowerCase()] || '');
}

/** @param {any} [req] */
export function resolveAppBaseUrl(req) {
  const configured = cleanEnv(process.env.APP_BASE_URL);
  if (configured) return configured.replace(/\/$/, '');

  if (req) {
    const fwdProto = readHeader(req, 'x-forwarded-proto').split(',')[0].trim();
    const fwdHost = readHeader(req, 'x-forwarded-host').split(',')[0].trim();
    const host = fwdHost || readHeader(req, 'host').split(',')[0].trim();
    if (host) {
      const proto = fwdProto || (host.includes('localhost') || host.startsWith('127.') ? 'http' : 'https');
      return `${proto}://${host}`;
    }
    if (req.url) {
      try {
        return new URL(req.url).origin;
      } catch {
        // ignore
      }
    }
  }
  return 'http://localhost:3000';
}

/** @param {any} [req] */
export function getXenditConfigStatus(req) {
  const secretConfigured = Boolean(cleanEnv(process.env.XENDIT_SECRET_KEY));
  const webhookConfigured = Boolean(cleanEnv(process.env.XENDIT_WEBHOOK_TOKEN));
  const baseUrl = resolveAppBaseUrl(req);
  return {
    mode: secretConfigured ? 'live' : 'sandbox-simulation',
    secretConfigured,
    webhookConfigured,
    webhookUrl: `${baseUrl}/api/webhooks/xendit`,
  };
}

export function verifyXenditWebhookToken(headerToken) {
  const expected = cleanEnv(process.env.XENDIT_WEBHOOK_TOKEN);
  if (!expected) return false;
  return cleanEnv(headerToken) === expected;
}

export async function createXenditHostedInvoice({
  externalId,
  amount,
  currency = 'IDR',
  payerEmail,
  description,
  successRedirectUrl,
  failureRedirectUrl,
  invoiceDurationSeconds = 86400 * 3,
}) {
  const secretKey = cleanEnv(process.env.XENDIT_SECRET_KEY);

  if (!secretKey) {
    return {
      mode: 'sandbox-simulation',
      xenditInvoiceId: `xnd_sim_${Date.now().toString(36)}`,
      externalId,
      status: 'PENDING',
      invoiceUrl: `${successRedirectUrl}&sim=1`,
      paymentChannel: 'XENDIT_SANDBOX_VA_QRIS',
      expiryDate: new Date(Date.now() + invoiceDurationSeconds * 1000).toISOString(),
    };
  }

  const basicAuth = Buffer.from(`${secretKey}:`).toString('base64');
  const response = await fetch('https://api.xendit.co/v2/invoices', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      external_id: externalId,
      amount: Math.round(Number(amount)),
      currency,
      payer_email: payerEmail,
      description,
      invoice_duration: invoiceDurationSeconds,
      success_redirect_url: successRedirectUrl,
      failure_redirect_url: failureRedirectUrl,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      payload?.message || `Xendit invoice creation failed (${response.status}).`
    );
  }

  return {
    mode: 'live',
    xenditInvoiceId: payload.id,
    externalId: payload.external_id || externalId,
    status: payload.status || 'PENDING',
    invoiceUrl: payload.invoice_url,
    paymentChannel: payload.payment_channel || payload.payment_method || 'XENDIT_HOSTED',
    expiryDate: payload.expiry_date || null,
  };
}

export async function fetchXenditInvoiceStatus(xenditInvoiceId) {
  const secretKey = cleanEnv(process.env.XENDIT_SECRET_KEY);
  if (!secretKey || !xenditInvoiceId || String(xenditInvoiceId).startsWith('xnd_sim_')) {
    return null;
  }

  const basicAuth = Buffer.from(`${secretKey}:`).toString('base64');
  const response = await fetch(
    `https://api.xendit.co/v2/invoices/${encodeURIComponent(xenditInvoiceId)}`,
    {
      headers: {
        Authorization: `Basic ${basicAuth}`,
      },
    }
  );
  if (!response.ok) return null;
  const payload = await response.json().catch(() => null);
  if (!payload) return null;
  return {
    status: payload.status,
    paymentChannel: payload.payment_channel || payload.payment_method || null,
    paidAt: payload.paid_at || null,
    invoiceUrl: payload.invoice_url || null,
  };
}
