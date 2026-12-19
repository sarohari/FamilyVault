import { describe, expect, test } from 'vitest';
import type { VaultV1 } from './model';
import { parseVaultJson, serializeVault } from './codec';
import { VaultValidationError } from './errors';

const base: VaultV1 = {
  schemaVersion: 1,
  vaultId: '11111111-1111-4111-8111-111111111111',
  bankAccounts: [{
    id: '22222222-2222-4222-8222-222222222222',
    createdAt: '2026-01-02T03:04:05.006Z',
    updatedAt: '2026-01-02T03:04:05.006Z',
    institutionName: 'Example Bank',
    accountName: 'Household',
    accountType: 'Savings',
    accountNumber: '001234567890',
    branch: 'Main',
    nomineeName: 'Example Nominee',
    notes: 'Synthetic note',
  }],
  loans: [{
    id: '33333333-3333-4333-8333-333333333333',
    createdAt: '2026-02-03T04:05:06.007Z',
    updatedAt: '2026-02-04T04:05:06.007Z',
    lenderName: 'Example Lender',
    loanName: 'Example Loan',
    loanNumber: '000123',
    loanType: 'Home',
    loanStartDate: '2024-02-29',
    originalAmount: '125000.00',
    outstandingAmount: '82000.50',
    notes: 'Synthetic loan note',
  }],
};

function reject(value: unknown, path?: string) {
  try {
    parseVaultJson(JSON.stringify(value));
    throw new Error('Expected rejection');
  } catch (error) {
    expect(error).toBeInstanceOf(VaultValidationError);
    if (path) expect((error as VaultValidationError).path).toBe(path);
  }
}

describe('version-1 codec', () => {
  test('round trips empty and populated vaults without changing full numbers or amounts', () => {
    const empty: VaultV1 = { ...base, bankAccounts: [], loans: [] };
    expect(parseVaultJson(serializeVault(empty))).toEqual(empty);
    expect(parseVaultJson(serializeVault(base))).toEqual(base);
    expect(serializeVault(base)).toContain('"001234567890"');
    expect(serializeVault(base)).toContain('"82000.50"');
  });

  test('rejects malformed, missing and unsupported versions', () => {
    expect(() => parseVaultJson('{')).toThrow(VaultValidationError);
    reject({ ...base, schemaVersion: undefined }, 'schemaVersion');
    reject({ ...base, schemaVersion: 2 }, 'schemaVersion');
    reject({ ...base, schemaVersion: '1' }, 'schemaVersion');
  });

  test('rejects unknown root and record fields', () => {
    reject({ ...base, extra: true }, 'extra');
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], balance: '1.00' }] }, 'bankAccounts[0].balance');
    reject({ ...base, loans: [{ ...base.loans[0], currency: 'INR' }] }, 'loans[0].currency');
  });

  test('rejects duplicate IDs across categories and bad UUIDs', () => {
    reject({ ...base, loans: [{ ...base.loans[0], id: base.bankAccounts[0].id }] }, 'loans[0].id');
    reject({ ...base, vaultId: 'not-a-uuid' }, 'vaultId');
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], id: 'ABCDEFAB-2222-4222-8222-222222222222' }] }, 'bankAccounts[0].id');
  });

  test('rejects invalid UTC timestamps, chronology and calendar dates', () => {
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], createdAt: '2026-02-30T03:04:05.006Z' }] }, 'bankAccounts[0].createdAt');
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], updatedAt: '2026-01-01T03:04:05.006Z' }] }, 'bankAccounts[0].updatedAt');
    reject({ ...base, loans: [{ ...base.loans[0], loanStartDate: '2025-02-29' }] }, 'loans[0].loanStartDate');
    reject({ ...base, loans: [{ ...base.loans[0], loanStartDate: '2024-02-29T00:00:00Z' }] }, 'loans[0].loanStartDate');
  });

  test('rejects invalid required and optional text without coercion', () => {
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], institutionName: '  ' }] }, 'bankAccounts[0].institutionName');
    reject({ ...base, loans: [{ ...base.loans[0], loanName: null }] }, 'loans[0].loanName');
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], branch: '' }] }, 'bankAccounts[0].branch');
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], notes: null }] }, 'bankAccounts[0].notes');
    reject({ ...base, loans: [{ ...base.loans[0], loanNumber: 123 }] }, 'loans[0].loanNumber');
  });

  test('enforces Unicode code-point limits, not UTF-16 code units', () => {
    const maxShort = '😀'.repeat(200);
    const maxNotes = '😀'.repeat(10000);
    expect(parseVaultJson(JSON.stringify({ ...base, bankAccounts: [{ ...base.bankAccounts[0], branch: maxShort, notes: maxNotes }] })).bankAccounts[0].branch).toBe(maxShort);
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], branch: maxShort + 'x' }] }, 'bankAccounts[0].branch');
    reject({ ...base, bankAccounts: [{ ...base.bankAccounts[0], notes: maxNotes + 'x' }] }, 'bankAccounts[0].notes');
  });

  test('accepts only canonical INR decimal strings with at most 15 integer digits', () => {
    expect(parseVaultJson(JSON.stringify({ ...base, loans: [{ ...base.loans[0], originalAmount: '999999999999999.99' }] })).loans[0].originalAmount).toBe('999999999999999.99');
    for (const amount of ['-1.00', '1', '1.5', '01.00', '000.00', '1000000000000000.00', '1e2', '₹1.00', '1,000.00', 1]) {
      reject({ ...base, loans: [{ ...base.loans[0], originalAmount: amount }] }, 'loans[0].originalAmount');
    }
  });
});
