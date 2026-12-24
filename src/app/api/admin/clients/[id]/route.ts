import { NextRequest, NextResponse } from 'next/server';
import { calculateRetainerPricing, getPodForTier } from '@/lib/server/catalog.mjs';
import {
  appendActivity,
  getClients,
  getSiteConfig,
  sanitizeClient,
  saveClients,
} from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const {
      tierSlug,
      billing,
      status,
      effectiveMonthlyRate,
      pod,
      kpis,
      monthlySeries,
      entityType,
      industry,
    } = await req.json().catch(() => ({}));

    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c: { id: string }) => c.id === id);
    if (!client) {
      return NextResponse.json({ error: 'Client not found.' }, { status: 404 });
    }

    if (entityType) client.entityType = entityType;
    if (industry) client.industry = industry;

    if (tierSlug || billing || status || effectiveMonthlyRate !== undefined) {
      const nextTierSlug = tierSlug || client.retainer.tierSlug;
      const nextBilling = billing || client.retainer.billing;
      const pricing = calculateRetainerPricing(
        nextTierSlug,
        nextBilling,
        client.retainer.addons || [],
        siteConfig
      );
      const customRate =
        effectiveMonthlyRate !== undefined && Number(effectiveMonthlyRate) > 0
          ? Math.round(Number(effectiveMonthlyRate))
          : pricing.effectiveMonthlyRate;

      client.retainer = {
        ...client.retainer,
        tierSlug: pricing.tier.slug,
        tierName: pricing.tier.name,
        billing: pricing.billing,
        monthlyRate: pricing.tier.monthlyPrice,
        effectiveMonthlyRate: customRate,
        cycleTotal: customRate * (pricing.billing === 'quarterly' ? 3 : 1),
        closeSla: pricing.tier.closeSla,
        status: status || client.retainer.status,
      };
      if (!pod) {
        client.pod = getPodForTier(pricing.tier.slug, siteConfig.advisoryTeam);
      }
    }

    if (Array.isArray(pod) && pod.length > 0) {
      client.pod = pod;
    }

    if (kpis && typeof kpis === 'object') {
      client.kpis = {
        ...client.kpis,
        monthlyRevenue: Number(kpis.monthlyRevenue ?? client.kpis.monthlyRevenue),
        revenueChangePct: String(kpis.revenueChangePct ?? client.kpis.revenueChangePct),
        netOperatingIncome: Number(kpis.netOperatingIncome ?? client.kpis.netOperatingIncome),
        netMarginLabel: String(kpis.netMarginLabel ?? client.kpis.netMarginLabel),
        cashBalance: Number(kpis.cashBalance ?? client.kpis.cashBalance),
        runwayLabel: String(kpis.runwayLabel ?? client.kpis.runwayLabel),
        taxReserve: Number(kpis.taxReserve ?? client.kpis.taxReserve),
        taxStatusLabel: String(kpis.taxStatusLabel ?? client.kpis.taxStatusLabel),
      };
    }

    if (Array.isArray(monthlySeries) && monthlySeries.length > 0) {
      client.monthlySeries = monthlySeries.map((pt: any) => ({
        month: String(pt.month || ''),
        revenue: Number(pt.revenue) || 0,
        expenses: Number(pt.expenses) || 0,
        netIncome: Number(pt.netIncome) || 0,
        cash: Number(pt.cash) || 0,
      }));
    }

    await saveClients(clients);
    await appendActivity(
      'retainer',
      `Client 360 Updated: ${client.companyName}`,
      `${auth.admin.fullName} updated retainer or live financial KPIs for ${client.companyName}.`
    );

    return NextResponse.json({ client: sanitizeClient(client) });
  } catch (err) {
    return handleApiError(err);
  }
}

