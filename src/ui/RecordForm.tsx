import { useState } from 'react';
import type { BankAccount, Loan, RecordMeta } from '../vault/model';
import type { Category } from './CategoryTabs';

export type FormFields = Omit<BankAccount, keyof RecordMeta> | Omit<Loan, keyof RecordMeta>;
type Field = { key: string; label: string; required?: boolean; kind?: 'date' | 'notes' };

const bankFields: Field[] = [
  { key: 'institutionName', label: 'Institution name', required: true },
  { key: 'accountName', label: 'Account name' },
  { key: 'accountType', label: 'Account type' },
  { key: 'accountNumber', label: 'Account number' },
  { key: 'branch', label: 'Branch' },
  { key: 'nomineeName', label: 'Nominee name' },
  { key: 'notes', label: 'Notes', kind: 'notes' },
];
const loanFields: Field[] = [
  { key: 'lenderName', label: 'Lender name', required: true },
  { key: 'loanName', label: 'Loan name', required: true },
  { key: 'loanNumber', label: 'Loan number' },
  { key: 'loanType', label: 'Loan type' },
  { key: 'loanStartDate', label: 'Loan start date', kind: 'date' },
  { key: 'originalAmount', label: 'Original amount (INR)' },
  { key: 'outstandingAmount', label: 'Outstanding amount (INR)' },
  { key: 'notes', label: 'Notes', kind: 'notes' },
];

export const fieldsFor = (category: Category) => category === 'bank' ? bankFields : loanFields;

export function RecordForm({ category, initial, error, onDirtyChange, onSave, onBack }: {
  category: Category;
  initial: FormFields;
  error: { field?: string; message: string } | null;
  onDirtyChange: (dirty: boolean) => void;
  onSave: (fields: FormFields) => void;
  onBack: () => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fieldsFor(category).map((field) => [field.key, String((initial as unknown as Record<string, unknown>)[field.key] ?? '')])));
  const original = Object.fromEntries(fieldsFor(category).map((field) => [field.key, String((initial as unknown as Record<string, unknown>)[field.key] ?? '')]));
  function change(key: string, value: string) {
    const next = { ...values, [key]: value };
    setValues(next);
    onDirtyChange(Object.keys(next).some((name) => next[name] !== original[name]));
  }
  return <section className="form-page" aria-label={category === 'bank' ? 'Bank account form' : 'Loan form'}>
    <button className="text-button" type="button" onClick={onBack}>Back to records</button>
    <h2>{category === 'bank' ? 'Bank account' : 'Loan'} record</h2>
    <p className="warning">These details are unencrypted. Do not enter passwords, PINs, CVVs or banking login details, including in Notes.</p>
    <form noValidate onSubmit={(event) => { event.preventDefault(); onSave(values as unknown as FormFields); }}>
      {fieldsFor(category).map((field) => <label className="field" key={field.key}>
        <span>{field.label}{field.required ? ' *' : ''}</span>
        {field.kind === 'notes' ? <textarea aria-label={field.label} value={values[field.key]} onChange={(event) => change(field.key, event.target.value)} rows={5} /> :
          <input aria-label={field.label} type={field.kind === 'date' ? 'date' : 'text'} value={values[field.key]} onChange={(event) => change(field.key, event.target.value)} />}
        {error?.field === field.key && <small className="field-error" role="alert">{error.message}</small>}
      </label>)}
      {error && !error.field && <p className="field-error" role="alert">{error.message}</p>}
      <div className="form-actions"><button type="submit" className="primary">Save record</button><button type="button" onClick={onBack}>Cancel</button></div>
    </form>
  </section>;
}
