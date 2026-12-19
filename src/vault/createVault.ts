import type { VaultV1 } from './model';

export function createEmptyVault(id: string): VaultV1 {
  return {
    schemaVersion: 1,
    vaultId: id,
    bankAccounts: [],
    loans: [],
  };
}

export function newUuid(): string {
  return crypto.randomUUID();
}
