import type { BankAccount, Loan, RecordMeta, VaultV1 } from './model';
import { VaultValidationError } from './errors';

type JsonObject = Record<string, unknown>;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const UTC_MILLIS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const INR_AMOUNT = /^(?:0|[1-9]\d{0,14})\.\d{2}$/;
const META = ['id', 'createdAt', 'updatedAt'];
const BANK_FIELDS = ['institutionName', 'accountName', 'accountType', 'accountNumber', 'branch', 'nomineeName', 'notes'];
const LOAN_FIELDS = ['lenderName', 'loanName', 'loanNumber', 'loanType', 'loanStartDate', 'originalAmount', 'outstandingAmount', 'notes'];

function invalid(path: string, code: string): never {
  throw new VaultValidationError(path, code);
}

function object(value: unknown, path: string): JsonObject {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) invalid(path, 'object');
  return value as JsonObject;
}

function keys(value: JsonObject, allowed: readonly string[], path: string): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) invalid(path ? `${path}.${key}` : key, 'unknown-field');
  }
}

function uuid(value: unknown, path: string): string {
  if (typeof value !== 'string' || !UUID_V4.test(value)) invalid(path, 'uuid-v4');
  return value;
}

function timestamp(value: unknown, path: string): string {
  if (typeof value !== 'string' || !UTC_MILLIS.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString() !== value) invalid(path, 'utc-millisecond-timestamp');
  return value;
}

function dateOnly(value: unknown, path: string): string {
  if (typeof value !== 'string' || !DATE_ONLY.test(value)) invalid(path, 'calendar-date');
  const instant = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(instant.valueOf()) || instant.toISOString().slice(0, 10) !== value) invalid(path, 'calendar-date');
  return value;
}

function requiredText(value: unknown, path: string, limit: number): string {
  if (typeof value !== 'string' || !value.trim() || [...value].length > limit) invalid(path, 'text');
  return value;
}

function optionalText(value: JsonObject, field: string, path: string, limit = 200): string | undefined {
  if (!Object.hasOwn(value, field)) return undefined;
  return requiredText(value[field], `${path}.${field}`, limit);
}

function optionalAmount(value: JsonObject, field: string, path: string): string | undefined {
  if (!Object.hasOwn(value, field)) return undefined;
  const amount = value[field];
  if (typeof amount !== 'string' || !INR_AMOUNT.test(amount)) invalid(`${path}.${field}`, 'inr-amount');
  return amount;
}

function metadata(value: JsonObject, path: string, seenIds: Set<string>): RecordMeta {
  const id = uuid(value.id, `${path}.id`);
  if (seenIds.has(id)) invalid(`${path}.id`, 'duplicate-id');
  seenIds.add(id);
  const createdAt = timestamp(value.createdAt, `${path}.createdAt`);
  const updatedAt = timestamp(value.updatedAt, `${path}.updatedAt`);
  if (updatedAt < createdAt) invalid(`${path}.updatedAt`, 'before-created-at');
  return { id, createdAt, updatedAt };
}

function bank(value: unknown, path: string, seenIds: Set<string>): BankAccount {
  const row = object(value, path);
  keys(row, [...META, ...BANK_FIELDS], path);
  const accountName = optionalText(row, 'accountName', path);
  const accountType = optionalText(row, 'accountType', path);
  const accountNumber = optionalText(row, 'accountNumber', path);
  const branch = optionalText(row, 'branch', path);
  const nomineeName = optionalText(row, 'nomineeName', path);
  const notes = optionalText(row, 'notes', path, 10000);
  return {
    ...metadata(row, path, seenIds),
    institutionName: requiredText(row.institutionName, `${path}.institutionName`, 200),
    ...(accountName !== undefined && { accountName }),
    ...(accountType !== undefined && { accountType }),
    ...(accountNumber !== undefined && { accountNumber }),
    ...(branch !== undefined && { branch }),
    ...(nomineeName !== undefined && { nomineeName }),
    ...(notes !== undefined && { notes }),
  };
}

function loan(value: unknown, path: string, seenIds: Set<string>): Loan {
  const row = object(value, path);
  keys(row, [...META, ...LOAN_FIELDS], path);
  const loanNumber = optionalText(row, 'loanNumber', path);
  const loanType = optionalText(row, 'loanType', path);
  const originalAmount = optionalAmount(row, 'originalAmount', path);
  const outstandingAmount = optionalAmount(row, 'outstandingAmount', path);
  const notes = optionalText(row, 'notes', path, 10000);
  return {
    ...metadata(row, path, seenIds),
    lenderName: requiredText(row.lenderName, `${path}.lenderName`, 200),
    loanName: requiredText(row.loanName, `${path}.loanName`, 200),
    ...(loanNumber !== undefined && { loanNumber }),
    ...(loanType !== undefined && { loanType }),
    ...(Object.hasOwn(row, 'loanStartDate') && { loanStartDate: dateOnly(row.loanStartDate, `${path}.loanStartDate`) }),
    ...(originalAmount !== undefined && { originalAmount }),
    ...(outstandingAmount !== undefined && { outstandingAmount }),
    ...(notes !== undefined && { notes }),
  };
}

export function parseVaultJson(raw: string): VaultV1 {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    invalid('$', 'malformed-json');
  }
  return validateVault(parsed);
}

export function validateVault(input: unknown): VaultV1 {
  const root = object(input, '$');
  if (root.schemaVersion !== 1) invalid('schemaVersion', 'unsupported-version');
  keys(root, ['schemaVersion', 'vaultId', 'bankAccounts', 'loans'], '');
  const vaultId = uuid(root.vaultId, 'vaultId');
  if (!Array.isArray(root.bankAccounts)) invalid('bankAccounts', 'array');
  if (!Array.isArray(root.loans)) invalid('loans', 'array');
  const seenIds = new Set<string>();
  return {
    schemaVersion: 1,
    vaultId,
    bankAccounts: root.bankAccounts.map((item, index) => bank(item, `bankAccounts[${index}]`, seenIds)),
    loans: root.loans.map((item, index) => loan(item, `loans[${index}]`, seenIds)),
  };
}

export function serializeVault(vault: VaultV1): string {
  return JSON.stringify(validateVault(vault));
}
