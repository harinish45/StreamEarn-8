import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1, parseJsonArray } from '@/lib/cf/d1';
import { INTEGRATION_PROVIDERS, type IntegrationProvider } from '@/lib/integrations';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });

    const { results } = await getD1()
      .prepare(
        `SELECT provider, provider_account_id, account_email, account_name, scopes, last_synced_at, created_at, updated_at
         FROM user_integrations
         WHERE owner_id = ?`,
      )
      .bind(session.userId)
      .all<Record<string, unknown>>();

    const rows = results || [];
    const configured = new Set(rows.map((row) => String(row.provider)));
    const integrations = (Object.keys(INTEGRATION_PROVIDERS) as IntegrationProvider[]).map((provider) => {
      const row = rows.find((item) => item.provider === provider);
      return {
        provider,
        ...INTEGRATION_PROVIDERS[provider],
        configured: configured.has(provider),
        account: row
          ? {
              id: row.provider_account_id,
              email: row.account_email,
              name: row.account_name,
              scopes: parseJsonArray<string>(row.scopes),
              lastSyncedAt: row.last_synced_at,
              connectedAt: row.created_at,
              updatedAt: row.updated_at,
            }
          : null,
      };
    });

    return NextResponse.json(integrations, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('[integrations] list failed', error);
    return NextResponse.json({ error: 'Unable to load integrations' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
