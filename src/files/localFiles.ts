import type { VaultV1 } from '../vault/model';
import { parseVaultJson, serializeVault } from '../vault/codec';
import { VaultSizeError } from '../vault/errors';

export interface DownloadToken { revision: number; filename: string }
const MAX_BYTES = 5_242_880;

export async function readVaultFile(file: File): Promise<VaultV1> {
  if (file.size > MAX_BYTES) throw new VaultSizeError();
  const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the selected file.'));
    reader.readAsArrayBuffer(file);
  });
  let raw: string;
  try {
    raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Vault file is not valid UTF-8. The open vault was not changed.');
  }
  return parseVaultJson(raw);
}

export function startJsonDownload(vault: VaultV1, now: Date, revision: number): DownloadToken {
  const json = serializeVault(vault);
  if (new TextEncoder().encode(json).byteLength > MAX_BYTES) throw new VaultSizeError();
  const timestamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const filename = `family-vault-${timestamp}.json`;
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    if (typeof URL.revokeObjectURL === 'function') setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  return { revision, filename };
}
