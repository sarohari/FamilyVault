import { afterEach, describe, expect, test, vi } from 'vitest';
import { readVaultFile, startJsonDownload } from './localFiles';
import { VaultSizeError, VaultValidationError } from '../vault/errors';
import type { VaultV1 } from '../vault/model';

const empty: VaultV1 = { schemaVersion: 1, vaultId: '11111111-1111-4111-8111-111111111111', bankAccounts: [], loans: [] };
const fileOf = (text: string) => new File([text], 'synthetic.json', { type: 'application/json' });

afterEach(() => vi.restoreAllMocks());

describe('local vault files', () => {
  test('rejects over-limit files before reading or parsing', async () => {
    const file = new File([new Uint8Array(5_242_881)], 'oversize.json');
    const read = vi.spyOn(FileReader.prototype, 'readAsArrayBuffer');
    await expect(readVaultFile(file)).rejects.toThrow(VaultSizeError);
    expect(read).not.toHaveBeenCalled();
  });

  test('reads a complete valid file and rejects malformed or unsupported input', async () => {
    await expect(readVaultFile(fileOf(JSON.stringify(empty)))).resolves.toEqual(empty);
    await expect(readVaultFile(fileOf('{'))).rejects.toThrow(VaultValidationError);
    await expect(readVaultFile(fileOf(JSON.stringify({ ...empty, schemaVersion: 2 })))).rejects.toThrow(VaultValidationError);
  });

  test('rejects malformed UTF-8 bytes instead of importing replacement characters', async () => {
    const raw = JSON.stringify({ ...empty, bankAccounts: [{
      id: '22222222-2222-4222-8222-222222222222',
      createdAt: '2026-12-20T00:00:00.000Z', updatedAt: '2026-12-20T00:00:00.000Z',
      institutionName: 'X',
    }] });
    const bytes = new TextEncoder().encode(raw);
    bytes[raw.indexOf('"X"') + 1] = 0xff;
    await expect(readVaultFile(new File([bytes], 'invalid-utf8.json'))).rejects.toThrow(/UTF-8/);
  });

  test('starts a non-identifying UTC download whose blob round trips', async () => {
    let blob: Blob | undefined;
    const create = vi.spyOn(URL, 'createObjectURL').mockImplementation((value) => { blob = value as Blob; return 'blob:synthetic'; });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const token = startJsonDownload(empty, new Date('2026-12-19T09:08:07.000Z'), 4);
    expect(token).toEqual({ revision: 4, filename: 'family-vault-20261219T090807Z.json' });
    expect(create).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(blob).toBeDefined();
    const content = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob!);
    });
    expect(JSON.parse(content)).toEqual(empty);
  });
});
