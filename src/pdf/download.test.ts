import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { downloadR1Pdf } from './download';
import type { VaultV1 } from '../vault/model';

const { download, createPdf } = vi.hoisted(() => {
  const download = vi.fn(async () => {});
  return { download, createPdf: vi.fn(() => ({ download })) };
});
vi.mock('pdfmake/build/pdfmake', () => ({ default: { createPdf, addVirtualFileSystem: vi.fn(), addFonts: vi.fn() } }));

const generatedAt = '2026-12-20T09:08:07.000Z';
const base: VaultV1 = {
  schemaVersion: 1, vaultId: '11111111-1111-4111-8111-111111111111', bankAccounts: [], loans: [],
};

beforeEach(() => {
  download.mockClear(); createPdf.mockClear();
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer })));
});
afterEach(() => vi.unstubAllGlobals());

describe('R1 PDF download', () => {
  test('starts a non-identifying timestamped PDF download while leaving source JSON unchanged', async () => {
    const vault = { ...base, bankAccounts: [{
      id: '22222222-2222-4222-8222-222222222222', createdAt: generatedAt, updatedAt: generatedAt,
      institutionName: 'Example Bank ꞵ ⱥ', accountNumber: '00123',
    }] };
    const before = JSON.stringify(vault);
    await downloadR1Pdf(vault, generatedAt);
    expect(createPdf).toHaveBeenCalledOnce();
    expect(download).toHaveBeenCalledWith('family-vault-report-20261220T090807Z.pdf');
    expect(JSON.stringify(vault)).toBe(before);
  });

  test.each([
    ['non-Latin', '漢', 'U+6F22'],
    ['unrenderable fullwidth Latin', 'Ａ', 'U+FF21'],
  ])('rejects %s with field-specific actionable error and no PDF', async (_name, char, codepoint) => {
    const vault = { ...base, bankAccounts: [{
      id: '22222222-2222-4222-8222-222222222222', createdAt: generatedAt, updatedAt: generatedAt,
      institutionName: 'Example Bank', notes: `Synthetic ${char} note`,
    }] };
    const before = JSON.stringify(vault);
    await expect(downloadR1Pdf(vault, generatedAt)).rejects.toThrow(`Bank accounts → Notes: ${codepoint}`);
    expect(createPdf).not.toHaveBeenCalled();
    expect(JSON.stringify(vault)).toBe(before);
  });
});
