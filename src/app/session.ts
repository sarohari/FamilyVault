import type { VaultV1 } from '../vault/model';

export class DraftGuardError extends Error {
  constructor() {
    super('Save this record or explicitly discard the draft before leaving or exporting.');
    this.name = 'DraftGuardError';
  }
}

export interface SessionState {
  vault: VaultV1;
  revision: number;
  confirmedRevision: number;
  draftDirty: boolean;
  pendingDownloadRevision: number | null;
}

export type SessionAction =
  | { type: 'draftChanged'; dirty: boolean }
  | { type: 'draftDiscarded' }
  | { type: 'recordCommitted'; vault: VaultV1 }
  | { type: 'newVault' | 'replaceVault'; vault: VaultV1 }
  | { type: 'downloadStarted' | 'downloadConfirmed'; revision: number }
  | { type: 'downloadCancelled' | 'cancel' };

export function createSession(vault: VaultV1): SessionState {
  return { vault, revision: 0, confirmedRevision: 0, draftDirty: false, pendingDownloadRevision: null };
}

export function isUnsaved(state: SessionState): boolean {
  return state.draftDirty || state.revision !== state.confirmedRevision;
}

export function transition(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'cancel': return state;
    case 'draftChanged': return { ...state, draftDirty: action.dirty };
    case 'draftDiscarded': return { ...state, draftDirty: false };
    case 'recordCommitted': return { ...state, vault: action.vault, revision: state.revision + 1, draftDirty: false };
    case 'newVault':
      if (state.draftDirty) throw new DraftGuardError();
      return { vault: action.vault, revision: state.revision + 1, confirmedRevision: state.revision, draftDirty: false, pendingDownloadRevision: null };
    case 'replaceVault':
      if (state.draftDirty) throw new DraftGuardError();
      return { vault: action.vault, revision: state.revision + 1, confirmedRevision: state.revision + 1, draftDirty: false, pendingDownloadRevision: null };
    case 'downloadStarted':
      if (state.draftDirty) throw new DraftGuardError();
      if (action.revision !== state.revision) throw new Error('Download snapshot revision is not current.');
      return { ...state, pendingDownloadRevision: action.revision };
    case 'downloadConfirmed':
      if (state.pendingDownloadRevision !== action.revision) return state;
      return { ...state, confirmedRevision: action.revision, pendingDownloadRevision: null };
    case 'downloadCancelled': return { ...state, pendingDownloadRevision: null };
  }
}
