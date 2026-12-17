import { describe, expect, it } from 'vitest';
import {
  generateLicenseKey,
  maskLicenseKey,
  signLicenseToken,
  verifyLicenseToken,
} from '@/lib/licensing';

describe('SaaS License Token Signing & Key Generation', () => {
  it('generates prefixed license keys and masks them cleanly', () => {
    const proKey = generateLicenseKey('growth');
    const agencyKey = generateLicenseKey('agency');
    expect(proKey).toMatch(/^CS-PRO-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);
    expect(agencyKey).toMatch(/^CS-AGY-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);
    expect(maskLicenseKey(proKey)).toContain('••••');
  });

  it('signs and verifies license tokens while rejecting tampered tokens', () => {
    const key = generateLicenseKey('agency');
    const token = signLicenseToken(key);
    expect(verifyLicenseToken(token)).toBe(key);
    expect(verifyLicenseToken(`${token}tampered`)).toBeNull();
    expect(verifyLicenseToken('CS-AGY-FAKE-0000-0000.00000000000000000000000000000000')).toBeNull();
  });
});
