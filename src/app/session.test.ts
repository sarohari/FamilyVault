import { describe, expect, test } from 'vitest';
import type { VaultV1 } from '../vault/model';
import { DraftGuardError, createSession, isUnsaved, transition } from './session';

const first: VaultV1 = { schemaVersion: 1, vaultId: '11111111-1111-4111-8111-111111111111', bankAccounts: [], loans: [] };
const replacement: VaultV1 = { ...first, vaultId: '22222222-2222-4222-8222-222222222222' };

describe('in-memory session transitions', () => {
  test('tracks committed changes, draft state, and best-effort leave warning state', () => {
    const initial = createSession(first);
    expect(isUnsaved(initial)).toBe(false);
    const draft = transition(initial, { type: 'draftChanged', dirty: true });
    expect(isUnsaved(draft)).toBe(true);
    expect(isUnsaved(transition(draft, { type: 'draftDiscarded' }))).toBe(false);
    const committed = transition(initial, { type: 'recordCommitted', vault: replacement });
    expect(committed.revision).toBe(1);
    expect(isUnsaved(committed)).toBe(true);
    expect(initial.vault).toBe(first);
  });

  test('guards draft against new, replacement, and download until explicitly discarded', () => {
    const draft = transition(createSession(first), { type: 'draftChanged', dirty: true });
    expect(() => transition(draft, { type: 'newVault', vault: replacement })).toThrow(DraftGuardError);
    expect(() => transition(draft, { type: 'replaceVault', vault: replacement })).toThrow(DraftGuardError);
    expect(() => transition(draft, { type: 'downloadStarted', revision: 0 })).toThrow(DraftGuardError);
    const discarded = transition(draft, { type: 'draftDiscarded' });
    expect(transition(discarded, { type: 'newVault', vault: replacement }).vault).toEqual(replacement);
    expect(draft.vault).toBe(first);
  });

  test('cancelled replacement and new actions leave session unchanged', () => {
    const dirty = transition(createSession(first), { type: 'recordCommitted', vault: replacement });
    expect(transition(dirty, { type: 'cancel' })).toBe(dirty);
    expect(dirty.vault).toEqual(replacement);
    expect(isUnsaved(dirty)).toBe(true);
  });

  test('download started leaves dirty status until matching snapshot confirmation', () => {
    const dirty = transition(createSession(first), { type: 'recordCommitted', vault: replacement });
    const started = transition(dirty, { type: 'downloadStarted', revision: dirty.revision });
    expect(started.pendingDownloadRevision).toBe(dirty.revision);
    expect(isUnsaved(started)).toBe(true);
    const confirmed = transition(started, { type: 'downloadConfirmed', revision: dirty.revision });
    expect(isUnsaved(confirmed)).toBe(false);
    expect(confirmed.confirmedRevision).toBe(dirty.revision);
  });

  test('older confirmation cannot clear newer edit or draft, blocked download remains dirty', () => {
    const once = transition(createSession(first), { type: 'recordCommitted', vault: replacement });
    const started = transition(once, { type: 'downloadStarted', revision: once.revision });
    const newer = transition(started, { type: 'recordCommitted', vault: first });
    const afterOldConfirmation = transition(newer, { type: 'downloadConfirmed', revision: once.revision });
    expect(afterOldConfirmation.confirmedRevision).toBeLessThan(newer.revision);
    expect(isUnsaved(afterOldConfirmation)).toBe(true);
    const withDraft = transition(started, { type: 'draftChanged', dirty: true });
    expect(isUnsaved(transition(withDraft, { type: 'downloadConfirmed', revision: once.revision }))).toBe(true);
    expect(isUnsaved(transition(started, { type: 'downloadCancelled' }))).toBe(true);
  });

  test('validated file replacement resets clean state; new vault is an unsaved snapshot', () => {
    const dirty = transition(createSession(first), { type: 'recordCommitted', vault: first });
    const opened = transition(dirty, { type: 'replaceVault', vault: replacement });
    expect(opened.vault).toEqual(replacement);
    expect(isUnsaved(opened)).toBe(false);
    const fresh = transition(opened, { type: 'newVault', vault: first });
    expect(fresh.vault).toEqual(first);
    expect(isUnsaved(fresh)).toBe(true);
  });
});
