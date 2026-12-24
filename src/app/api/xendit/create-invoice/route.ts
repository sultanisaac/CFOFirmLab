import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { calculateRetainerPricing, formatMoneyServer } from '@/lib/server/catalog.mjs';
import {
  appendActivity,
  getClients,
  getInvoices,
  getSessionRecord,
  getSiteConfig,
  sanitizeClient,
  saveInvoices,
} from '@/lib/server/db.mjs';
import {
  extractToken,
  handleApiError,
  issueClientSession,
  markInvoicePaidAndProvision,
} from '@/lib/server/helpers';
import { hashPassword } from '@/lib/server/seed.mjs';
import { createXenditHostedInvoice, resolveAppBaseUrl } from '@/lib/server/xendit.mjs';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const siteConfig = await getSiteConfig();
    const baseUrl = resolveAppBaseUrl(req);

    // Branch A: Admin issuing a custom Xendit invoice
    if (body.kind === 'custom') {
      const token = extractToken(req);
      const session = await getSessionRecord(token);
      if (!session || session.type !== 'admin') {
        return NextResponse.json(
          { error: 'Admin authentication required to issue custom invoices.' },
          { status: 401 }
        );
      }

      const { clientId, description, amount, dueDays = 7 } = body;
      const numericAmount = Math.round(Number(amount) || 0);
      if (!clientId || !description?.trim() || numericAmount <= 0) {
        return NextResponse.json(
          { error: 'Please select a client, enter a description, and enter a valid amount.' },
          { status: 400 }
        );
      }

      const clients = await getClients();
      const client = clients.find((c: { id: string }) => c.id === clientId);
      if (!client) {
        return NextResponse.json({ error: 'Client workspace not found.' }, { status: 404 });
      }

      const currency = siteConfig.currency || 'IDR';
      const externalId = `CFO-INV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const invId = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const dueDateObj = new Date(Date.now() + Number(dueDays) * 86400 * 1000);

      const xenditResp = await createXenditHostedInvoice({
        externalId,
        amount: numericAmount,
        currency,
        payerEmail: client.email,
        description: `${client.companyName}: ${description.trim()}`,
        successRedirectUrl: `${baseUrl}/retainer?status=success&ref=${encodeURIComponent(externalId)}`,
        failureRedirectUrl: `${baseUrl}/retainer?status=failed&ref=${encodeURIComponent(externalId)}`,
        invoiceDurationSeconds: Number(dueDays) * 86400,
      });

      const invoice = {
        id: invId,
        externalId,
        xenditInvoiceId: xenditResp.xenditInvoiceId,
        invoiceUrl: xenditResp.invoiceUrl,
        mode: xenditResp.mode,
        clientId: client.id,
        companyName: client.companyName,
        date: new Date().toISOString().slice(0, 10),
        dueDate: dueDateObj.toISOString().slice(0, 10),
        description: description.trim(),
        tierName: 'Custom Advisory Invoice',
        billing: 'one_time',
        currency,
        amount: numericAmount,
        status: xenditResp.status || 'PENDING',
        paymentChannel: xenditResp.paymentChannel,
        paymentMethod: xenditResp.mode === 'live' ? 'Xendit Hosted Checkout' : 'Xendit Sandbox Checkout',
        lineItems: [{ label: description.trim(), amount: numericAmount }],
      };

      const invoices = await getInvoices();
      invoices.unshift(invoice);
      await saveInvoices(invoices);
      await appendActivity(
        'invoice',
        `Xendit Invoice Issued: ${client.companyName}`,
        `${invoice.description} (${formatMoneyServer(invoice.amount, currency)}) created (${externalId}).`
      );

      return NextResponse.json(
        { invoice, invoiceUrl: invoice.invoiceUrl, mode: xenditResp.mode },
        { status: 201 }
      );
    }

    // Branch B: Public Retainer Onboarding Checkout (/retainer)
    const {
      tier = 'growth',
      billing = 'monthly',
      addons = [],
      fullName,
      email,
      companyName,
      entityType = 'PT',
      password,
      agreedToTerms,
      signatureName,
      paymentChannel = 'VIRTUAL_ACCOUNT_BCA',
      bookingId = null,
      instantSandboxComplete = false,
    } = body;

    if (!fullName?.trim() || !email?.trim() || !companyName?.trim()) {
      return NextResponse.json(
        { error: 'Please complete your full name, work email, and company name.' },
        { status: 400 }
      );
    }
    if (!password || String(password).length < 6) {
      return NextResponse.json(
        { error: 'Please choose a Client Portal password of at least 6 characters.' },
        { status: 400 }
      );
    }
    if (!agreedToTerms || !signatureName?.trim()) {
      return NextResponse.json(
        { error: 'Please accept the Fixed-Fee Engagement Letter and enter your typed e-signature.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const clients = await getClients();
    if (clients.some((c: { email: string }) => c.email === normalizedEmail)) {
      return NextResponse.json(
        {
          error:
            'An account with this work email already exists. Please sign in to the Client Portal or use another email address.',
        },
        { status: 409 }
      );
    }

    const pricing = calculateRetainerPricing(
      tier,
      billing,
      Array.isArray(addons) ? addons : [],
      siteConfig
    );
    const externalId = `CFO-RET-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const invId = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const lineItems = [
      {
        label: `${pricing.tier.name} (${
          pricing.billing === 'quarterly'
            ? `Quarterly Cycle, ${pricing.quarterlyDiscountPct}% Off`
            : 'Monthly Fixed Retainer'
        })`,
        amount: pricing.tierCycleTotal,
      },
      ...pricing.selectedAddons.map((addon: { name: string; billingType: string; price: number }) => ({
        label: `${addon.name} (${
          addon.billingType === 'monthly'
            ? pricing.billing === 'quarterly'
              ? '3 Months'
              : 'Monthly'
            : 'One-Time'
        })`,
        amount:
          addon.billingType === 'monthly'
            ? addon.price * pricing.monthsInCycle
            : addon.price,
      })),
    ];

    const xenditResp = await createXenditHostedInvoice({
      externalId,
      amount: pricing.dueToday,
      currency: pricing.currency,
      payerEmail: normalizedEmail,
      description: `CFOFirmLab ${pricing.tier.name} Retainer (${companyName.trim()})`,
      successRedirectUrl: `${baseUrl}/retainer?status=success&ref=${encodeURIComponent(externalId)}`,
      failureRedirectUrl: `${baseUrl}/retainer?status=failed&ref=${encodeURIComponent(externalId)}`,
    });

    const invoice = {
      id: invId,
      externalId,
      xenditInvoiceId: xenditResp.xenditInvoiceId,
      invoiceUrl: xenditResp.invoiceUrl,
      mode: xenditResp.mode,
      clientId: null,
      companyName: companyName.trim(),
      date: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 3 * 86400 * 1000).toISOString().slice(0, 10),
      description: `${pricing.tier.name}: Initial Onboarding Retainer`,
      tierName: pricing.tier.name,
      billing: pricing.billing,
      currency: pricing.currency,
      amount: pricing.dueToday,
      status: 'PENDING',
      paymentChannel: paymentChannel || xenditResp.paymentChannel,
      paymentMethod:
        xenditResp.mode === 'live'
          ? 'Xendit Hosted Invoice'
          : `Xendit Sandbox (${paymentChannel || 'VA / QRIS'})`,
      lineItems,
      pendingOnboarding: {
        tier: pricing.tier.slug,
        billing: pricing.billing,
        addons: pricing.selectedAddons.map((a: { id: string }) => a.id),
        fullName: fullName.trim(),
        email: normalizedEmail,
        companyName: companyName.trim(),
        entityType,
        passwordHash: hashPassword(String(password)),
        signatureName: signatureName.trim(),
        bookingId,
      },
    };

    const invoices = await getInvoices();
    invoices.unshift(invoice);
    await saveInvoices(invoices);

    if (xenditResp.mode === 'sandbox-simulation' && instantSandboxComplete) {
      const settled = await markInvoicePaidAndProvision(
        invoice,
        paymentChannel || 'XENDIT_SANDBOX_VA_QRIS'
      );
      const token = settled.client ? await issueClientSession(settled.client.id) : null;
      return NextResponse.json(
        {
          mode: 'sandbox-simulation',
          paidImmediately: true,
          token,
          client: sanitizeClient(settled.client),
          retainer: settled.client?.retainer || null,
          invoice: settled.invoice,
          invoiceUrl: settled.invoice?.invoiceUrl,
          pricing,
        },
        { status: 201 }
      );
    }

    await appendActivity(
      'invoice',
      `Xendit Retainer Checkout Started: ${companyName.trim()}`,
      `Pending ${formatMoneyServer(pricing.dueToday, pricing.currency)} invoice (${externalId}).`
    );

    return NextResponse.json(
      {
        mode: xenditResp.mode,
        paidImmediately: false,
        invoice,
        invoiceUrl: xenditResp.invoiceUrl,
        pricing,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

