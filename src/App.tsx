import { useEffect, useRef, useState } from 'react';
import type { BankAccount, Loan, RecordMeta, VaultV1 } from './vault/model';
import { createEmptyVault, newUuid } from './vault/createVault';
import { RecordValidationError, createBankAccount, createLoan, deleteBankAccount, deleteLoan, updateBankAccount, updateLoan } from './vault/records';
import { VaultSizeError } from './vault/errors';
import { readVaultFile, startJsonDownload } from './files/localFiles';
import { downloadR1Pdf } from './pdf/download';
import { createSession, isUnsaved, transition, type SessionState } from './app/session';
import { CategoryTabs, type Category } from './ui/CategoryTabs';
import { RecordList } from './ui/RecordList';
import { RecordForm, fieldsFor, type FormFields } from './ui/RecordForm';
import { FileActions } from './ui/FileActions';
import { UnsavedDialog } from './ui/UnsavedDialog';

type View = 'list' | 'detail' | 'form';
type Dialog = 'draft' | 'new' | 'replace' | 'delete' | 'pdf' | null;
type FormError = { field?: string; message: string } | null;

export default function App() {
  const [session, setSessionState] = useState(() => createSession(createEmptyVault(newUuid())));
  const sessionRef = useRef(session);
  const [category, setCategory] = useState<Category>('bank');
  const [view, setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [formError, setFormError] = useState<FormError>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState('');
  const [pendingJsonFilename, setPendingJsonFilename] = useState<string | null>(null);
  const [hasConfirmedDownload, setHasConfirmedDownload] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const pendingIntent = useRef<(() => void) | null>(null);
  const pendingImport = useRef<VaultV1 | null>(null);

  function setSession(next: SessionState) {
    sessionRef.current = next;
    setSessionState(next);
  }

  useEffect(() => {
    if (!isUnsaved(session)) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [session]);

  function guardDraft(intent: () => void) {
    if (sessionRef.current.draftDirty) {
      pendingIntent.current = intent;
      setDialog('draft');
    } else intent();
  }

  function discardDraft() {
    setSession(transition(sessionRef.current, { type: 'draftDiscarded' }));
    setView('list');
    setDialog(null);
    const next = pendingIntent.current;
    pendingIntent.current = null;
    next?.();
  }

  function chooseCategory(next: Category) {
    guardDraft(() => { setCategory(next); setView('list'); setSelectedId(null); setFormError(null); });
  }

  function beginAdd() {
    setFormMode('add'); setFormError(null); setSelectedId(null); setView('form');
  }

  function saveRecord(fields: FormFields) {
    const current = sessionRef.current;
    const now = new Date().toISOString();
    const id = formMode === 'edit' ? selectedId! : newUuid();
    try {
      let next: VaultV1;
      if (category === 'bank') {
        const bankFields = fields as Omit<BankAccount, keyof RecordMeta>;
        next = formMode === 'edit' ? updateBankAccount(current.vault, id, bankFields, now) : createBankAccount(current.vault, bankFields, id, now);
      } else {
        const loanFields = fields as Omit<Loan, keyof RecordMeta>;
        next = formMode === 'edit' ? updateLoan(current.vault, id, loanFields, now) : createLoan(current.vault, loanFields, id, now);
      }
      setSession(transition(current, { type: 'recordCommitted', vault: next }));
      setSelectedId(id);
      setView('detail');
      setFormError(null);
      setNotice('Record updated in this browser. Download a vault file to keep a copy.');
    } catch (error) {
      if (error instanceof RecordValidationError) {
        const field = error.path.split('.').at(-1);
        const editable = fieldsFor(category).find((entry) => entry.key === field);
        const message = error.code === 'before-created-at'
          ? 'This record was created later than this device clock. Check the device date and time before editing it.'
          : error.code === 'text' && (field === 'institutionName' || field === 'lenderName' || field === 'loanName')
            ? `${editable?.label} is required and must be within 200 characters.`
            : editable ? `${editable.label} has an invalid value. Check the format or length.`
              : `This record cannot be saved: ${error.message}`;
        setFormError({ field: editable?.key, message });
      } else if (error instanceof VaultSizeError) {
        setFormError({ message: 'This change would exceed the 5 MiB vault file limit. Shorten the record before saving.' });
      } else throw error;
    }
  }

  function doSave() {
    const current = sessionRef.current;
    try {
      const token = startJsonDownload(current.vault, new Date(), current.revision);
      setSession(transition(current, { type: 'downloadStarted', revision: token.revision }));
      setPendingJsonFilename(token.filename);
      setNotice('JSON download started. Earlier downloaded copies remain unchanged.');
    } catch (error) {
      setNotice(error instanceof Error ? `Download could not start: ${error.message}` : 'Download could not start.');
    }
  }

  async function doPdf() {
    setDialog(null);
    try {
      await downloadR1Pdf(sessionRef.current.vault, new Date().toISOString());
      setNotice('PDF download started. This does not save the vault file or clear unsaved changes.');
    } catch (error) {
      setNotice(error instanceof Error ? `PDF download could not start: ${error.message}` : 'PDF download could not start.');
    }
  }

  function requestNew() {
    guardDraft(() => {
      if (isUnsaved(sessionRef.current)) setDialog('new');
      else startNew();
    });
  }

  function startNew() {
    setSession(transition(sessionRef.current, { type: 'newVault', vault: createEmptyVault(newUuid()) }));
    setPendingJsonFilename(null);
    setHasConfirmedDownload(false);
    setView('list'); setSelectedId(null); setDialog(null); setNotice('New vault started. Download a vault file to keep it.');
  }

  async function fileChosen(file: File | undefined) {
    if (!file) return;
    try {
      const vault = await readVaultFile(file);
      guardDraft(() => {
        if (isUnsaved(sessionRef.current)) { pendingImport.current = vault; setDialog('replace'); }
        else replaceVault(vault);
      });
    } catch (error) {
      setNotice(error instanceof Error ? `Could not open vault file: ${error.message}` : 'Could not open vault file.');
    }
  }

  function replaceVault(vault: VaultV1) {
    setSession(transition(sessionRef.current, { type: 'replaceVault', vault }));
    setPendingJsonFilename(null);
    setHasConfirmedDownload(false);
    setCategory('bank'); setView('list'); setSelectedId(null); setDialog(null);
    pendingImport.current = null;
    setNotice('Vault file opened. No records were merged.');
  }

  function confirmDelete() {
    if (!selectedId) return;
    const current = sessionRef.current;
    const vault = category === 'bank' ? deleteBankAccount(current.vault, selectedId) : deleteLoan(current.vault, selectedId);
    setSession(transition(current, { type: 'recordCommitted', vault }));
    setDialog(null); setSelectedId(null); setView('list');
  }

  const records = category === 'bank' ? session.vault.bankAccounts : session.vault.loans;
  const selected = selectedId ? records.find((item) => item.id === selectedId) : undefined;
  const title = category === 'bank' ? 'bank account' : 'loan';

  return <main className="app-shell">
    <header className="site-header"><div><p className="eyebrow">Personal records • R1</p><h1>Family Vault</h1><p>Bank accounts and loans in a file you control.</p></div><span className={isUnsaved(session) ? 'status dirty' : 'status'}>{isUnsaved(session) ? 'Unsaved changes' : hasConfirmedDownload ? 'All changes downloaded' : 'No unsaved edits'}</span></header>
    <p className="warning">Family Vault R1 is open access and unencrypted. Anyone with this device or a downloaded JSON/PDF can read the details. Do not enter passwords, PINs, CVVs or banking login details.</p>
    <FileActions onSave={() => guardDraft(doSave)} onNew={requestNew} onOpen={() => guardDraft(() => fileInput.current?.click())} onPdf={() => guardDraft(() => setDialog('pdf'))} />
    <input ref={fileInput} className="sr-only" type="file" accept=".json,application/json" aria-label="Select vault file" tabIndex={-1} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; void fileChosen(file); }} />
    {session.pendingDownloadRevision !== null && <aside className="download-confirm" role="region" aria-label="JSON download confirmation"><p>Did the JSON vault file <strong>{pendingJsonFilename}</strong> appear in Downloads? A PDF does not count as a vault backup.</p><button onClick={() => { setSession(transition(sessionRef.current, { type: 'downloadConfirmed', revision: session.pendingDownloadRevision! })); setPendingJsonFilename(null); setHasConfirmedDownload(true); setNotice('JSON download confirmed.'); }}>Yes, named JSON vault file appeared in Downloads</button><button onClick={() => { setSession(transition(sessionRef.current, { type: 'downloadCancelled' })); setPendingJsonFilename(null); setNotice('JSON download not confirmed; changes remain unsaved.'); }}>No, keep unsaved</button></aside>}
    {notice && <p className="notice" role="status">{notice}</p>}
    <CategoryTabs active={category} onSelect={chooseCategory} />
    {view === 'list' && <RecordList category={category} records={records} onAdd={beginAdd} onView={(id) => { setSelectedId(id); setView('detail'); }} />}
    {view === 'detail' && selected && <section className="detail-page" aria-label={`${title} details`}>
      <button className="text-button" onClick={() => setView('list')}>Back to records</button>
      <h2>{category === 'bank' ? 'Bank account details' : 'Loan details'}</h2>
      <dl>{fieldsFor(category).filter((field) => (selected as unknown as Record<string, unknown>)[field.key] !== undefined).map((field) => <div key={field.key}><dt>{field.label}</dt><dd>{String((selected as unknown as Record<string, unknown>)[field.key])}</dd></div>)}
        <div><dt>Record ID</dt><dd>{selected.id}</dd></div><div><dt>Created</dt><dd>{selected.createdAt}</dd></div><div><dt>Updated</dt><dd>{selected.updatedAt}</dd></div>
      </dl>
      <div className="form-actions"><button className="primary" onClick={() => { setFormMode('edit'); setFormError(null); setView('form'); }}>Edit {title}</button><button className="danger" onClick={() => setDialog('delete')}>Delete {title}</button></div>
    </section>}
    {view === 'form' && <RecordForm key={`${category}-${formMode}-${selectedId ?? 'new'}`} category={category} initial={formMode === 'edit' && selected ? selected : category === 'bank' ? { institutionName: '' } : { lenderName: '', loanName: '' }} error={formError} onDirtyChange={(dirty) => setSession(transition(sessionRef.current, { type: 'draftChanged', dirty }))} onSave={saveRecord} onBack={() => guardDraft(() => { setView('list'); setFormError(null); })} />}
    {dialog === 'draft' && <UnsavedDialog title="Unsaved record draft" actions={[{ label: 'Keep editing', onClick: () => { setDialog(null); pendingIntent.current = null; } }, { label: 'Discard draft', onClick: discardDraft, primary: true }]} >Save this record or discard the draft before leaving or exporting.</UnsavedDialog>}
    {dialog === 'new' && <UnsavedDialog title="Start a new vault?" actions={[{ label: 'Cancel', onClick: () => setDialog(null) }, { label: 'Save vault file', onClick: () => { setDialog(null); doSave(); } }, { label: 'Discard changes and start new', onClick: startNew, primary: true }]}>The current vault has unsaved changes. A download will leave it open; start a new vault separately.</UnsavedDialog>}
    {dialog === 'replace' && <UnsavedDialog title="Replace the open vault?" actions={[{ label: 'Cancel', onClick: () => { pendingImport.current = null; setDialog(null); } }, { label: 'Replace vault', onClick: () => { if (pendingImport.current) replaceVault(pendingImport.current); }, primary: true }]}>The selected file is valid. Replacing the open vault will discard unsaved changes; no records will be merged.</UnsavedDialog>}
    {dialog === 'delete' && <UnsavedDialog title={`Delete ${title}?`} actions={[{ label: 'Cancel', onClick: () => setDialog(null) }, { label: 'Confirm delete', onClick: confirmDelete, primary: true }]}>This removes the record from this browser session. Older downloaded files are unchanged.</UnsavedDialog>}
    {dialog === 'pdf' && <UnsavedDialog title="Download PDF?" actions={[{ label: 'Cancel', onClick: () => setDialog(null) }, { label: 'Download unencrypted PDF', onClick: () => { void doPdf(); }, primary: true }]}>This PDF contains readable personal information, including full account and loan numbers. It is not encrypted. Keep the downloaded file in a protected location; downloading it does not save the JSON vault.</UnsavedDialog>}
  </main>;
}
