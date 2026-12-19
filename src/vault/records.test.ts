import { describe, expect, test } from 'vitest';
import type { BankAccount, VaultV1 } from './model';
import { serializeVault } from './codec';
import { VaultSizeError } from './errors';
import {
  RecordValidationError,
  createBankAccount, updateBankAccount, deleteBankAccount,
  createLoan, updateLoan, deleteLoan,
} from './records';

const VAULT_ID = '11111111-1111-4111-8111-111111111111';
const BANK_ID = '22222222-2222-4222-8222-222222222222';
const LOAN_ID = '33333333-3333-4333-8333-333333333333';
const START = '2026-01-02T03:04:05.006Z';
const LATER = '2026-01-03T03:04:05.006Z';
const empty: VaultV1 = { schemaVersion: 1, vaultId: VAULT_ID, bankAccounts: [], loans: [] };

describe('record operations', () => {
  test('adds, views, edits, and deletes banks while preserving metadata and input', () => {
    const added = createBankAccount(empty, { institutionName: 'Example Bank', accountNumber: '00123', nomineeName: 'Example Nominee', branch: '  ' }, BANK_ID, START);
    expect(empty.bankAccounts).toEqual([]);
    expect(added.bankAccounts[0]).toEqual({ id: BANK_ID, createdAt: START, updatedAt: START, institutionName: 'Example Bank', accountNumber: '00123', nomineeName: 'Example Nominee' });
    const changed = updateBankAccount(added, BANK_ID, { institutionName: 'New Bank', accountNumber: '00123' }, LATER);
    expect(changed.bankAccounts[0]).toEqual({ id: BANK_ID, createdAt: START, updatedAt: LATER, institutionName: 'New Bank', accountNumber: '00123' });
    expect(added.bankAccounts[0].institutionName).toBe('Example Bank');
    expect(deleteBankAccount(changed, BANK_ID).bankAccounts).toEqual([]);
    expect(changed.bankAccounts).toHaveLength(1);
  });

  test('adds, edits, and deletes loans with normalized optional INR amounts and date-only start', () => {
    const added = createLoan(empty, { lenderName: 'Lender', loanName: 'Loan', loanNumber: '00042', loanStartDate: '2024-02-29', originalAmount: '12', outstandingAmount: '12.5', notes: '' }, LOAN_ID, START);
    expect(added.loans[0]).toEqual({ id: LOAN_ID, createdAt: START, updatedAt: START, lenderName: 'Lender', loanName: 'Loan', loanNumber: '00042', loanStartDate: '2024-02-29', originalAmount: '12.00', outstandingAmount: '12.50' });
    const changed = updateLoan(added, LOAN_ID, { lenderName: 'Lender', loanName: 'New Loan', outstandingAmount: '0' }, LATER);
    expect(changed.loans[0]).toEqual({ id: LOAN_ID, createdAt: START, updatedAt: LATER, lenderName: 'Lender', loanName: 'New Loan', outstandingAmount: '0.00' });
    expect(deleteLoan(changed, LOAN_ID).loans).toEqual([]);
  });

  test('rejects duplicates, invalid values and missing records without mutating input', () => {
    const bank = createBankAccount(empty, { institutionName: 'Bank' }, BANK_ID, START);
    const before = structuredClone(bank);
    expect(() => createLoan(bank, { lenderName: 'Lender', loanName: 'Loan' }, BANK_ID, START)).toThrow(RecordValidationError);
    expect(() => updateBankAccount(bank, LOAN_ID, { institutionName: 'Bank' }, LATER)).toThrow(RecordValidationError);
    expect(() => deleteLoan(bank, LOAN_ID)).toThrow(RecordValidationError);
    expect(() => updateBankAccount(bank, BANK_ID, { institutionName: '  ' }, LATER)).toThrow(RecordValidationError);
    expect(() => createLoan(bank, { lenderName: 'Lender', loanName: 'Loan', originalAmount: '-1' }, LOAN_ID, LATER)).toThrow(RecordValidationError);
    expect(() => createBankAccount(bank, { institutionName: 'Bank', secret: '  ' } as unknown as { institutionName: string }, LOAN_ID, LATER)).toThrow(RecordValidationError);
    expect(() => updateBankAccount(bank, BANK_ID, { institutionName: 'Bank', id: LOAN_ID } as unknown as { institutionName: string }, LATER)).toThrow(RecordValidationError);
    expect(bank).toEqual(before);
  });

  test('rejects a multibyte edit crossing the exact serialized UTF-8 5 MiB boundary', () => {
    const accounts: BankAccount[] = Array.from({ length: 130 }, (_, index) => ({
      id: `aaaaaaaa-aaaa-4aaa-8aaa-${String(index).padStart(12, '0')}`,
      createdAt: START,
      updatedAt: START,
      institutionName: 'Bank',
      notes: '😀'.repeat(10000),
    }));
    const near: VaultV1 = { ...empty, bankAccounts: accounts };
    const size = (value: VaultV1) => new TextEncoder().encode(serializeVault(value)).byteLength;
    const spare = 5_242_880 - size(near);
    expect(spare).toBeGreaterThan(0);
    const extra: BankAccount = { id: BANK_ID, createdAt: START, updatedAt: START, institutionName: 'Bank', notes: 'x' };
    const extraOverhead = size({ ...near, bankAccounts: [...accounts, extra] }) - size(near) - 1;
    const fillBytes = spare - extraOverhead;
    const fill = '😀'.repeat(Math.floor(fillBytes / 4)) + 'x'.repeat(fillBytes % 4);
    const exact: VaultV1 = { ...near, bankAccounts: [...accounts, { ...extra, notes: fill }] };
    expect([...fill].length).toBeLessThan(10000);
    expect(size(exact)).toBe(5_242_880);
    const before = structuredClone(exact);
    expect(() => updateBankAccount(exact, BANK_ID, { institutionName: 'Bank', notes: fill + '😀' }, LATER)).toThrow(VaultSizeError);
    expect(exact).toEqual(before);
  });
});
