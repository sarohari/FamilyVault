import { expect, test } from 'vitest';
import { createEmptyVault, newUuid } from './createVault';

test('creates an empty version-1 vault with the supplied ID', () => {
  expect(createEmptyVault('11111111-1111-4111-8111-111111111111')).toEqual({
    schemaVersion: 1,
    vaultId: '11111111-1111-4111-8111-111111111111',
    bankAccounts: [],
    loans: [],
  });
});

test('generates a canonical lowercase UUID v4', () => {
  expect(newUuid()).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
});
