import dns from 'node:dns/promises';
import net from 'node:net';

export interface ValidatedTarget {
  normalizedUrl: string;
  origin: string;
  hostname: string;
  resolvedAddresses: string[];
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
  '169.254.169.254',
]);

function getAllowedLocalOrigins(): Set<string> {
  const raw = process.env.CITESCOPE_ALLOWED_LOCAL_ORIGINS || '';
  const origins = new Set<string>();
  for (const entry of raw.split(',')) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    try {
      const u = new URL(trimmed);
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        origins.add(u.origin.toLowerCase());
      }
    } catch {
      // Ignore malformed entries
    }
  }
  return origins;
}

function isExplicitlyAllowedLocalOrigin(parsed: URL): boolean {
  const allowed = getAllowedLocalOrigins();
  if (allowed.size === 0) return false;
  return allowed.has(parsed.origin.toLowerCase());
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const trimmed = ip.trim().toLowerCase();

  // Strip IPv4-mapped IPv6 prefix ::ffff:
  if (trimmed.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(trimmed.slice(7));
  }

  const version = net.isIP(trimmed);
  if (version === 4) {
    const parts = trimmed.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 198 && (b === 18 || b === 19)) return true; // Benchmark
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (version === 6) {
    if (trimmed === '::' || trimmed === '::1') return true;
    if (trimmed.startsWith('fc') || trimmed.startsWith('fd')) return true; // fc00::/7 ULA
    if (trimmed.startsWith('fe8') || trimmed.startsWith('fe9') || trimmed.startsWith('fea') || trimmed.startsWith('feb')) {
      return true; // fe80::/10 link-local
    }
    if (trimmed.startsWith('ff')) return true; // Multicast
    return false;
  }

  return true;
}

export function normalizeInputUrl(rawInput: string): URL {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    throw new Error('Please enter a website URL to audit.');
  }
  if (cleaned.length > 2048) {
    throw new Error('URL exceeds maximum allowed length (2048 characters).');
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(cleaned);
  const candidate = hasScheme ? cleaned : `https://${cleaned}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Invalid URL format. Example: https://stripe.com or linear.app');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported protocol "${parsed.protocol}". Only http:// and https:// are permitted.`);
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not permitted.');
  }

  const host = parsed.hostname.toLowerCase();
  if (isExplicitlyAllowedLocalOrigin(parsed)) {
    return parsed;
  }

  if (BLOCKED_HOSTNAMES.has(host) || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Private or internal network hostnames are blocked for security.');
  }

  if (!host || (!host.includes('.') && net.isIP(host) === 0)) {
    throw new Error('Please provide a valid public domain name (e.g. vercel.com).');
  }

  if (net.isIP(host) !== 0 && isPrivateOrReservedIp(host)) {
    throw new Error('Private, loopback, or reserved IP addresses are blocked for security.');
  }

  return parsed;
}

export async function validateAndResolveTarget(rawInput: string): Promise<ValidatedTarget> {
  const parsed = normalizeInputUrl(rawInput);
  const hostname = parsed.hostname.toLowerCase();

  if (isExplicitlyAllowedLocalOrigin(parsed)) {
    return {
      normalizedUrl: parsed.toString(),
      origin: parsed.origin,
      hostname,
      resolvedAddresses: ['127.0.0.1'],
    };
  }

  let addresses: string[] = [];
  if (net.isIP(hostname) !== 0) {
    addresses = [hostname];
  } else {
    try {
      const records = await dns.lookup(hostname, { all: true, verbatim: true });
      addresses = records.map((r) => r.address);
    } catch {
      throw new Error(`DNS resolution failed for "${hostname}". Verify the domain exists and is publicly reachable.`);
    }
  }

  if (addresses.length === 0) {
    throw new Error(`No DNS records found for "${hostname}".`);
  }

  for (const addr of addresses) {
    if (isPrivateOrReservedIp(addr)) {
      throw new Error(`Target "${hostname}" resolves to a private or reserved network address and is blocked.`);
    }
  }

  return {
    normalizedUrl: parsed.toString(),
    origin: parsed.origin,
    hostname,
    resolvedAddresses: addresses,
  };
}
