export class VaultValidationError extends Error {
  constructor(public readonly path: string, public readonly code: string) {
    super(`Invalid vault field: ${path} (${code})`);
    this.name = 'VaultValidationError';
  }
}

export class VaultSizeError extends Error {
  constructor() {
    super('Vault file exceeds the 5 MiB limit.');
    this.name = 'VaultSizeError';
  }
}
