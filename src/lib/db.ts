import fs from 'node:fs';
import path from 'node:path';
import { createClient, type Client, type InValue } from '@libsql/client';
import type { AuditReport, AuditSummaryRow, ComparisonReport } from '@/lib/geo/types';

export type PlanTier = 'free' | 'growth' | 'agency';

export interface LicenseRecord {
  licenseKey: string;
  plan: PlanTier;
  status: 'active' | 'revoked';
  customerEmail: string;
  provider: string;
  createdAt: string;
  updatedAt: string;
}

interface SqlDriver {
  mode: 'turso-cloud' | 'local-sqlite';
  execute(sql: string, args?: InValue[]): Promise<{ rows: Record<string, unknown>[]; rowsAffected: number }>;
  execSchema(statements: string[]): Promise<void>;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS audits (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    hostname TEXT NOT NULL,
    final_url TEXT NOT NULL,
    overall_score INTEGER NOT NULL,
    grade TEXT NOT NULL,
    readiness_tier TEXT NOT NULL,
    ttfb_ms INTEGER NOT NULL,
    llms_found INTEGER NOT NULL,
    search_bots_allowed INTEGER NOT NULL,
    search_bots_total INTEGER NOT NULL,
    report_json TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_audits_created_at ON audits (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_audits_hostname ON audits (hostname, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS comparisons (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    primary_hostname TEXT NOT NULL,
    competitor_hostname TEXT NOT NULL,
    overall_diff INTEGER NOT NULL,
    winner TEXT NOT NULL,
    report_json TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS billing_events (
    id TEXT PRIMARY KEY,
    received_at TEXT NOT NULL,
    provider TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload_json TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS licenses (
    license_key TEXT PRIMARY KEY,
    plan TEXT NOT NULL,
    status TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    provider TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS usage_quota (
    ip_hash TEXT NOT NULL,
    day_key TEXT NOT NULL,
    audit_count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (ip_hash, day_key)
  )`,
  `CREATE TABLE IF NOT EXISTS partner_clicks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clicked_at TEXT NOT NULL,
    partner_slug TEXT NOT NULL,
    partner_name TEXT NOT NULL,
    placement TEXT NOT NULL,
    source_host TEXT NOT NULL,
    referrer TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_partner_clicks_slug ON partner_clicks (partner_slug, clicked_at DESC)`,
];

let driverPromise: Promise<SqlDriver> | null = null;

function resolveLocalDbPath(): string {
  if (process.env.CITESCOPE_DB_PATH) {
    return process.env.CITESCOPE_DB_PATH;
  }
  return path.join(process.cwd(), 'data', 'citescope.db');
}

async function initDriver(): Promise<SqlDriver> {
  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  const tursoToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (tursoUrl) {
    const client: Client = createClient({
      url: tursoUrl,
      authToken: tursoToken || undefined,
    });

    const driver: SqlDriver = {
      mode: 'turso-cloud',
      async execute(sql, args = []) {
        const res = await client.execute({ sql, args });
        const rows = res.rows.map((r) => ({ ...r })) as Record<string, unknown>[];
        return { rows, rowsAffected: Number(res.rowsAffected ?? 0) };
      },
      async execSchema(statements) {
        for (const stmt of statements) {
          await client.execute(stmt);
        }
      },
    };
    await driver.execSchema(SCHEMA_STATEMENTS);
    return driver;
  }

  // Zero-config local fallback using Node 24 built-in node:sqlite
  const { DatabaseSync } = await import('node:sqlite');
  const dbPath = resolveLocalDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const localDb = new DatabaseSync(dbPath);
  localDb.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const driver: SqlDriver = {
    mode: 'local-sqlite',
    async execute(sql, args = []) {
      const stmt = localDb.prepare(sql);
      const isRead = /^\s*SELECT\b/i.test(sql);
      const bindArgs = args.map((v) => (v === undefined ? null : v)) as Array<
        string | number | bigint | Uint8Array | null
      >;
      if (isRead) {
        const rows = stmt.all(...bindArgs) as Record<string, unknown>[];
        return { rows, rowsAffected: 0 };
      }
      const result = stmt.run(...bindArgs);
      return { rows: [], rowsAffected: Number(result.changes ?? 0) };
    },
    async execSchema(statements) {
      for (const stmt of statements) {
        localDb.exec(stmt);
      }
    },
  };

  await driver.execSchema(SCHEMA_STATEMENTS);
  return driver;
}

async function getDriver(): Promise<SqlDriver> {
  if (!driverPromise) {
    driverPromise = initDriver().catch((err) => {
      driverPromise = null;
      throw err;
    });
  }
  return driverPromise;
}

export async function getStorageMode(): Promise<'turso-cloud' | 'local-sqlite'> {
  const driver = await getDriver();
  return driver.mode;
}

export async function saveAuditReport(report: AuditReport): Promise<void> {
  const driver = await getDriver();
  await driver.execute(
    `INSERT OR REPLACE INTO audits (
      id, created_at, hostname, final_url, overall_score, grade, readiness_tier,
      ttfb_ms, llms_found, search_bots_allowed, search_bots_total, report_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      report.id,
      report.createdAt,
      report.hostname,
      report.finalUrl,
      report.overallScore,
      report.grade,
      report.readinessTier,
      report.ttfbMs,
      report.llms.found && report.llms.validFormat ? 1 : 0,
      report.robots.searchBotsAllowed,
      report.robots.searchBotsTotal,
      JSON.stringify(report),
    ]
  );
}

export async function getAuditReportById(id: string): Promise<AuditReport | null> {
  const driver = await getDriver();
  const { rows } = await driver.execute('SELECT report_json FROM audits WHERE id = ?', [id]);
  const raw = rows[0]?.report_json;
  if (typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw) as AuditReport;
  } catch {
    return null;
  }
}

export async function getLatestAuditByHostname(hostname: string): Promise<AuditReport | null> {
  const driver = await getDriver();
  const { rows } = await driver.execute(
    'SELECT report_json FROM audits WHERE hostname = ? ORDER BY created_at DESC LIMIT 1',
    [hostname.toLowerCase()]
  );
  const raw = rows[0]?.report_json;
  if (typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw) as AuditReport;
  } catch {
    return null;
  }
}

export async function listAuditSummaries(limit = 50): Promise<AuditSummaryRow[]> {
  const driver = await getDriver();
  const safeLimit = Math.max(1, Math.min(200, limit));
  const { rows } = await driver.execute(
    `SELECT
      id, created_at, hostname, final_url, overall_score, grade, readiness_tier,
      ttfb_ms, llms_found, search_bots_allowed, search_bots_total
    FROM audits
    ORDER BY created_at DESC
    LIMIT ?`,
    [safeLimit]
  );

  return rows.map((r) => ({
    id: String(r.id),
    createdAt: String(r.created_at),
    hostname: String(r.hostname),
    finalUrl: String(r.final_url),
    overallScore: Number(r.overall_score),
    grade: String(r.grade),
    readinessTier: String(r.readiness_tier),
    ttfbMs: Number(r.ttfb_ms),
    llmsFound: Number(r.llms_found) === 1,
    searchBotsAllowed: Number(r.search_bots_allowed),
    searchBotsTotal: Number(r.search_bots_total),
  }));
}

export async function deleteAuditById(id: string): Promise<boolean> {
  const driver = await getDriver();
  const { rowsAffected } = await driver.execute('DELETE FROM audits WHERE id = ?', [id]);
  return rowsAffected > 0;
}

export async function saveComparisonReport(comparison: ComparisonReport): Promise<void> {
  const driver = await getDriver();
  await driver.execute(
    `INSERT OR REPLACE INTO comparisons (
      id, created_at, primary_hostname, competitor_hostname, overall_diff, winner, report_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      comparison.id,
      comparison.createdAt,
      comparison.primary.hostname,
      comparison.competitor.hostname,
      comparison.overallDiff,
      comparison.winner,
      JSON.stringify(comparison),
    ]
  );
}

export async function recordBillingEvent(
  id: string,
  provider: string,
  eventType: string,
  payload: unknown
): Promise<void> {
  const driver = await getDriver();
  await driver.execute(
    `INSERT OR REPLACE INTO billing_events (id, received_at, provider, event_type, payload_json)
     VALUES (?, ?, ?, ?, ?)`,
    [id, new Date().toISOString(), provider, eventType, JSON.stringify(payload)]
  );
}

export async function upsertLicense(record: Omit<LicenseRecord, 'createdAt' | 'updatedAt'>): Promise<LicenseRecord> {
  const driver = await getDriver();
  const now = new Date().toISOString();
  await driver.execute(
    `INSERT INTO licenses (license_key, plan, status, customer_email, provider, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(license_key) DO UPDATE SET
       plan = excluded.plan,
       status = excluded.status,
       customer_email = excluded.customer_email,
       updated_at = excluded.updated_at`,
    [
      record.licenseKey,
      record.plan,
      record.status,
      record.customerEmail,
      record.provider,
      now,
      now,
    ]
  );
  return { ...record, createdAt: now, updatedAt: now };
}

export async function findLicenseByKey(licenseKey: string): Promise<LicenseRecord | null> {
  const driver = await getDriver();
  const { rows } = await driver.execute(
    `SELECT license_key, plan, status, customer_email, provider, created_at, updated_at
     FROM licenses WHERE license_key = ?`,
    [licenseKey.trim()]
  );
  const r = rows[0];
  if (!r) return null;
  return {
    licenseKey: String(r.license_key),
    plan: String(r.plan) as PlanTier,
    status: String(r.status) as 'active' | 'revoked',
    customerEmail: String(r.customer_email),
    provider: String(r.provider),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export async function getDailyAuditCount(ipHash: string, dayKey: string): Promise<number> {
  const driver = await getDriver();
  const { rows } = await driver.execute(
    'SELECT audit_count FROM usage_quota WHERE ip_hash = ? AND day_key = ?',
    [ipHash, dayKey]
  );
  return Number(rows[0]?.audit_count ?? 0);
}

export async function incrementDailyAuditCount(ipHash: string, dayKey: string): Promise<number> {
  const driver = await getDriver();
  await driver.execute(
    `INSERT INTO usage_quota (ip_hash, day_key, audit_count)
     VALUES (?, ?, 1)
     ON CONFLICT(ip_hash, day_key) DO UPDATE SET audit_count = audit_count + 1`,
    [ipHash, dayKey]
  );
  return getDailyAuditCount(ipHash, dayKey);
}

export interface PartnerClickAnalytics {
  totalClicks: number;
  byPartner: Array<{
    partnerSlug: string;
    partnerName: string;
    clicks: number;
    lastClickedAt: string;
  }>;
  byPlacement: Array<{
    placement: string;
    clicks: number;
  }>;
  recentClicks: Array<{
    id: number;
    clickedAt: string;
    partnerSlug: string;
    partnerName: string;
    placement: string;
    sourceHost: string;
  }>;
}

export async function recordPartnerClick(params: {
  partnerSlug: string;
  partnerName: string;
  placement: string;
  sourceHost: string;
  referrer: string;
}): Promise<void> {
  const driver = await getDriver();
  await driver.execute(
    `INSERT INTO partner_clicks (clicked_at, partner_slug, partner_name, placement, source_host, referrer)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      new Date().toISOString(),
      params.partnerSlug,
      params.partnerName,
      params.placement.slice(0, 64) || 'unknown',
      params.sourceHost.slice(0, 128) || 'direct',
      params.referrer.slice(0, 240) || 'direct',
    ]
  );
}

export async function getPartnerClickAnalytics(): Promise<PartnerClickAnalytics> {
  const driver = await getDriver();
  const totalRes = await driver.execute('SELECT COUNT(*) as total FROM partner_clicks');
  const byPartnerRes = await driver.execute(
    `SELECT partner_slug, partner_name, COUNT(*) as clicks, MAX(clicked_at) as last_clicked_at
     FROM partner_clicks
     GROUP BY partner_slug, partner_name
     ORDER BY clicks DESC`
  );
  const byPlacementRes = await driver.execute(
    `SELECT placement, COUNT(*) as clicks
     FROM partner_clicks
     GROUP BY placement
     ORDER BY clicks DESC`
  );
  const recentRes = await driver.execute(
    `SELECT id, clicked_at, partner_slug, partner_name, placement, source_host
     FROM partner_clicks
     ORDER BY id DESC
     LIMIT 25`
  );

  return {
    totalClicks: Number(totalRes.rows[0]?.total ?? 0),
    byPartner: byPartnerRes.rows.map((r) => ({
      partnerSlug: String(r.partner_slug),
      partnerName: String(r.partner_name),
      clicks: Number(r.clicks),
      lastClickedAt: String(r.last_clicked_at),
    })),
    byPlacement: byPlacementRes.rows.map((r) => ({
      placement: String(r.placement),
      clicks: Number(r.clicks),
    })),
    recentClicks: recentRes.rows.map((r) => ({
      id: Number(r.id),
      clickedAt: String(r.clicked_at),
      partnerSlug: String(r.partner_slug),
      partnerName: String(r.partner_name),
      placement: String(r.placement),
      sourceHost: String(r.source_host),
    })),
  };
}
