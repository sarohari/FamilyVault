import type { BankAccount, Loan, RecordMeta, VaultV1 } from './model';
import { parseVaultJson, serializeVault } from './codec';
import { VaultSizeError, VaultValidationError } from './errors';

export class RecordValidationError extends Error {
  constructor(public readonly path: string, public readonly code: string) {
    super(`Invalid record field: ${path} (${code})`);
    this.name = 'RecordValidationError';
  }
}

type BankFields = Omit<BankAccount, keyof RecordMeta>;
type LoanFields = Omit<Loan, keyof RecordMeta>;
const MAX_BYTES = 5_242_880;
const AMOUNT_FIELDS = new Set(['originalAmount', 'outstandingAmount']);
const FORM_AMOUNT = /^(?:0|[1-9]\d{0,14})(?:\.\d{1,2})?$/;
const BANK_FIELDS = new Set(['institutionName', 'accountName', 'accountType', 'accountNumber', 'branch', 'nomineeName', 'notes']);
const LOAN_FIELDS = new Set(['lenderName', 'loanName', 'loanNumber', 'loanType', 'loanStartDate', 'originalAmount', 'outstandingAmount', 'notes']);

function normalize(fields: BankFields | LoanFields, allowed: Set<string>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (!allowed.has(key)) throw new RecordValidationError(key, 'unknown-field');
    if (typeof value === 'string' && !value.trim()) {
      if (key === 'institutionName' || key === 'lenderName' || key === 'loanName') result[key] = value;
      continue;
    }
    if (AMOUNT_FIELDS.has(key)) {
      if (typeof value !== 'string' || !FORM_AMOUNT.test(value)) throw new RecordValidationError(key, 'inr-amount');
      const [whole, fraction = ''] = value.split('.');
      result[key] = `${whole}.${fraction.padEnd(2, '0')}`;
    } else {
      result[key] = value;
    }
  }
  return result;
}

function commit(next: VaultV1): VaultV1 {
  let serialized: string;
  try {
    serialized = serializeVault(next);
  } catch (error) {
    if (error instanceof VaultValidationError) throw new RecordValidationError(error.path, error.code);
    throw error;
  }
  if (new TextEncoder().encode(serialized).byteLength > MAX_BYTES) throw new VaultSizeError();
  return parseVaultJson(serialized);
}

function findIndex<T extends RecordMeta>(records: T[], id: string): number {
  const index = records.findIndex((record) => record.id === id);
  if (index < 0) throw new RecordValidationError('id', 'not-found');
  return index;
}

export function createBankAccount(vault: VaultV1, fields: BankFields, id: string, now: string): VaultV1 {
  const record = { id, createdAt: now, updatedAt: now, ...normalize(fields, BANK_FIELDS) } as BankAccount;
  return commit({ ...vault, bankAccounts: [...vault.bankAccounts, record] });
}

export function updateBankAccount(vault: VaultV1, id: string, fields: BankFields, now: string): VaultV1 {
  const index = findIndex(vault.bankAccounts, id);
  const old = vault.bankAccounts[index];
  const record = { id: old.id, createdAt: old.createdAt, updatedAt: now, ...normalize(fields, BANK_FIELDS) } as BankAccount;
  return commit({ ...vault, bankAccounts: vault.bankAccounts.map((item, at) => at === index ? record : item) });
}

export function deleteBankAccount(vault: VaultV1, id: string): VaultV1 {
  const index = findIndex(vault.bankAccounts, id);
  return commit({ ...vault, bankAccounts: vault.bankAccounts.filter((_, at) => at !== index) });
}

export function createLoan(vault: VaultV1, fields: LoanFields, id: string, now: string): VaultV1 {
  const record = { id, createdAt: now, updatedAt: now, ...normalize(fields, LOAN_FIELDS) } as Loan;
  return commit({ ...vault, loans: [...vault.loans, record] });
}

export function updateLoan(vault: VaultV1, id: string, fields: LoanFields, now: string): VaultV1 {
  const index = findIndex(vault.loans, id);
  const old = vault.loans[index];
  const record = { id: old.id, createdAt: old.createdAt, updatedAt: now, ...normalize(fields, LOAN_FIELDS) } as Loan;
  return commit({ ...vault, loans: vault.loans.map((item, at) => at === index ? record : item) });
}

export function deleteLoan(vault: VaultV1, id: string): VaultV1 {
  const index = findIndex(vault.loans, id);
  return commit({ ...vault, loans: vault.loans.filter((_, at) => at !== index) });
}
