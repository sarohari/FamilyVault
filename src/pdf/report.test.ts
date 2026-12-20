import { describe, expect, test } from 'vitest';
import { buildR1PdfDefinition } from './report';
import type { VaultV1 } from '../vault/model';

const generatedAt = '2026-12-20T09:08:07.000Z';
const vault: VaultV1 = {
  schemaVersion: 1,
  vaultId: '11111111-1111-4111-8111-111111111111',
  bankAccounts: [{
    id: '22222222-2222-4222-8222-222222222222',
    createdAt: '2026-01-02T03:04:05.006Z', updatedAt: '2026-01-03T03:04:05.006Z',
    institutionName: 'Example Bank ꞵ ⱥ', accountName: 'Household', accountType: 'Savings',
    accountNumber: '001234567890', branch: 'Main', nomineeName: 'Example Nominee', notes: 'Synthetic bank note',
  }],
  loans: [{
    id: '33333333-3333-4333-8333-333333333333',
    createdAt: '2026-02-03T04:05:06.007Z', updatedAt: '2026-02-04T04:05:06.007Z',
    lenderName: 'Example Lender', loanName: 'Home loan', loanNumber: '000987', loanType: 'Home',
    loanStartDate: '2024-02-29', originalAmount: '125000.00', outstandingAmount: '82000.50', notes: 'Synthetic loan note',
  }],
};

describe('R1 PDF report projection', () => {
  test('includes all stored bank and loan fields, metadata, warning, and INR without mutating the vault', () => {
    const before = JSON.stringify(vault);
    const report = buildR1PdfDefinition(vault, generatedAt);
    const text = JSON.stringify(report);
    for (const value of [
      'Family Vault', generatedAt, 'not encrypted', 'Bank accounts', 'Loans',
      'Institution name', 'Example Bank ꞵ ⱥ', 'Account name', 'Household', 'Account type', 'Savings',
      'Account number', '001234567890', 'Branch', 'Main', 'Nominee name', 'Example Nominee', 'Synthetic bank note',
      'Lender name', 'Example Lender', 'Loan name', 'Home loan', 'Loan number', '000987', 'Loan type', 'Home',
      'Loan start date', '2024-02-29', 'Original amount', '₹125000.00', 'Outstanding amount', '₹82000.50',
      'Synthetic loan note', 'Record ID', '22222222-2222-4222-8222-222222222222',
      '33333333-3333-4333-8333-333333333333', 'Created', 'Updated',
    ]) expect(text).toContain(value);
    expect(report.pageOrientation).toBe('portrait');
    expect(report.pageSize).toBe('A4');
    expect(JSON.stringify(report.footer(2, 4))).toContain('Page 2 of 4');
    expect(JSON.stringify(report.footer(2, 4))).toContain(vault.vaultId);
    expect(JSON.stringify(vault)).toBe(before);
  });

  test('empty vault has both explicit category messages and report metadata', () => {
    const report = buildR1PdfDefinition({ ...vault, bankAccounts: [], loans: [] }, generatedAt);
    const text = JSON.stringify(report);
    expect(text).toContain('No bank accounts recorded');
    expect(text).toContain('No loans recorded');
    expect(text).toContain(generatedAt);
    expect(text).toContain('not encrypted');
  });

  test('long notes can break within an unbroken run and repeat the record heading', () => {
    const long = { ...vault, bankAccounts: [{ ...vault.bankAccounts[0], notes: 'x'.repeat(10_000) }] };
    const report = buildR1PdfDefinition(long, generatedAt);
    const text = JSON.stringify(report);
    expect(text).toContain('x'.repeat(10_000));
    expect(text).toContain('break-all');
    expect(text).toContain('headerRows');
    expect(text).toContain('continued on later pages if needed');
  });

  test('maximum-length unbroken bank and loan names wrap inside their card headings', () => {
    const wide = {
      ...vault,
      bankAccounts: [{ ...vault.bankAccounts[0], institutionName: 'W'.repeat(200) }],
      loans: [{ ...vault.loans[0], loanName: 'W'.repeat(200) }],
    };
    const report = buildR1PdfDefinition(wide, generatedAt);
    const cards = report.content.filter((node) => typeof node === 'object' && 'table' in node) as { table: { body: { text?: string; wordBreak?: string }[][] } }[];
    expect(cards).toHaveLength(2);
    for (const card of cards) {
      expect(card.table.body[0][0].text).toContain('W'.repeat(200));
      expect(card.table.body[0][0].wordBreak).toBe('break-all');
    }
  });
});
