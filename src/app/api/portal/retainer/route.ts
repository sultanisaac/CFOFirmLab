import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  calculateRetainerPricing,
  formatMoneyServer,
  getPodForTier,
  getTierBySlug,
} from '@/lib/server/catalog.mjs';
import {
  appendActivity,
  getClientMessages,
  getClients,
  getSiteConfig,
  saveClientMessages,
  saveClients,
} from '@/lib/server/db.mjs';
import { addMonthsIso, handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;

    const { tier, billing } = await req.json().catch(() => ({}));
    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c: { id: string }) => c.id === auth.client.id);
    if (!client) {
      return NextResponse.json({ error: 'Client not found.' }, { status: 404 });
    }

    const nextTierSlug = tier
      ? getTierBySlug(tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct).slug
      : client.retainer.tierSlug;
    const nextBilling =
      billing === 'quarterly' || billing === 'monthly' ? billing : client.retainer.billing;

    const pricing = calculateRetainerPricing(
      nextTierSlug,
      nextBilling,
      client.retainer.addons || [],
      siteConfig
    );
    const newPod = getPodForTier(nextTierSlug, siteConfig.advisoryTeam);
    const todayStr = new Date().toISOString().slice(0, 10);

    client.retainer = {
      ...client.retainer,
      tierSlug: pricing.tier.slug,
      tierName: pricing.tier.name,
      billing: pricing.billing,
      monthlyRate: pricing.tier.monthlyPrice,
      effectiveMonthlyRate: pricing.effectiveMonthlyRate,
      cycleTotal: pricing.recurringCycleTotal,
      closeSla: pricing.tier.closeSla,
      nextBillingDate: addMonthsIso(pricing.billing === 'quarterly' ? 3 : 1),
      history: [
        {
          date: todayStr,
          note: `Updated retainer to ${pricing.tier.name} (${pricing.billing}, ${formatMoneyServer(pricing.effectiveMonthlyRate, pricing.currency)}/mo).`,
        },
        ...(client.retainer.history || []),
      ],
    };
    client.pod = newPod;
    await saveClients(clients);

    const messages = await getClientMessages(client.id);
    const confirmationMsg = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      clientId: client.id,
      senderName: newPod[0].name,
      senderRole: newPod[0].role,
      senderType: 'advisor',
      topic: 'Billing',
      body: `Confirmed: your fixed retainer plan has been updated to ${pricing.tier.name} (${
        pricing.billing === 'quarterly'
          ? `Quarterly Billing, ${pricing.quarterlyDiscountPct}% Savings`
          : 'Monthly Retainer'
      } at ${formatMoneyServer(pricing.effectiveMonthlyRate, pricing.currency)}/mo, ${pricing.tier.closeSla} Close SLA).`,
      createdAt: new Date().toISOString(),
      readByAdmin: true,
    };
    messages.push(confirmationMsg);
    await saveClientMessages(client.id, messages);

    await appendActivity(
      'retainer',
      `Retainer Plan Updated: ${client.companyName}`,
      `Switched to ${pricing.tier.name} (${pricing.billing} · ${formatMoneyServer(pricing.effectiveMonthlyRate, pricing.currency)}/mo).`
    );

    return NextResponse.json({
      retainer: client.retainer,
      pod: client.pod,
      confirmationMessage: confirmationMsg,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

