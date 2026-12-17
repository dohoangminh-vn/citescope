import { describe, expect, it } from 'vitest';
import { isPrivateOrReservedIp, normalizeInputUrl } from '@/lib/security/ssrf';

describe('SSRF protection & URL normalization', () => {
  it('blocks loopback, RFC1918, cloud metadata, and IPv6 local addresses', () => {
    expect(isPrivateOrReservedIp('127.0.0.1')).toBe(true);
    expect(isPrivateOrReservedIp('10.0.0.12')).toBe(true);
    expect(isPrivateOrReservedIp('172.16.4.9')).toBe(true);
    expect(isPrivateOrReservedIp('192.168.1.55')).toBe(true);
    expect(isPrivateOrReservedIp('169.254.169.254')).toBe(true);
    expect(isPrivateOrReservedIp('::1')).toBe(true);
    expect(isPrivateOrReservedIp('::ffff:127.0.0.1')).toBe(true);
    expect(isPrivateOrReservedIp('fe80::1')).toBe(true);
    expect(isPrivateOrReservedIp('fc00::1234')).toBe(true);
  });

  it('permits public IPv4 and IPv6 addresses', () => {
    expect(isPrivateOrReservedIp('1.1.1.1')).toBe(false);
    expect(isPrivateOrReservedIp('8.8.8.8')).toBe(false);
    expect(isPrivateOrReservedIp('76.76.21.21')).toBe(false);
    expect(isPrivateOrReservedIp('2606:4700:4700::1111')).toBe(false);
  });

  it('normalizes bare domains to https and rejects dangerous schemes or local hosts', () => {
    expect(normalizeInputUrl('stripe.com').toString()).toBe('https://stripe.com/');
    expect(() => normalizeInputUrl('http://localhost:3000')).toThrow(/blocked/i);
    expect(() => normalizeInputUrl('http://169.254.169.254/latest/meta-data')).toThrow(/blocked/i);
    expect(() => normalizeInputUrl('file:///etc/passwd')).toThrow(/Unsupported protocol/i);
    expect(() => normalizeInputUrl('https://user:pass@example.com')).toThrow(/credentials/i);
  });

  it('permits ONLY exact explicitly allowlisted local staging origins when configured', () => {
    const prev = process.env.CITESCOPE_ALLOWED_LOCAL_ORIGINS;
    try {
      process.env.CITESCOPE_ALLOWED_LOCAL_ORIGINS = 'http://localhost:3001';
      expect(normalizeInputUrl('http://localhost:3001/').toString()).toBe('http://localhost:3001/');
      expect(normalizeInputUrl('http://localhost:3001/legacy-demo').toString()).toBe(
        'http://localhost:3001/legacy-demo'
      );
      expect(() => normalizeInputUrl('http://localhost:3000')).toThrow(/blocked/i);
      expect(() => normalizeInputUrl('http://169.254.169.254/latest/meta-data')).toThrow(/blocked/i);
    } finally {
      if (prev === undefined) {
        delete process.env.CITESCOPE_ALLOWED_LOCAL_ORIGINS;
      } else {
        process.env.CITESCOPE_ALLOWED_LOCAL_ORIGINS = prev;
      }
    }
  });
});
