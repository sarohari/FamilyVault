import type { BankAccount, Loan, RecordMeta, VaultV1 } from '../vault/model';

type Field<T> = readonly [label: string, key: keyof T];
type PdfNode = string | Record<string, unknown>;

export interface PdfDefinition {
  pageSize: 'A4';
  pageOrientation: 'portrait';
  pageMargins: [number, number, number, number];
  defaultStyle: { font: 'NotoSans'; fontSize: number; lineHeight: number };
  content: PdfNode[];
  footer: (page: number, count: number) => PdfNode;
}

const bankFields: readonly Field<BankAccount>[] = [
  ['Institution name', 'institutionName'], ['Account name', 'accountName'],
  ['Account type', 'accountType'], ['Account number', 'accountNumber'],
  ['Branch', 'branch'], ['Nominee name', 'nomineeName'], ['Notes', 'notes'],
];

const loanFields: readonly Field<Loan>[] = [
  ['Lender name', 'lenderName'], ['Loan name', 'loanName'], ['Loan number', 'loanNumber'],
  ['Loan type', 'loanType'], ['Loan start date', 'loanStartDate'],
  ['Original amount (INR)', 'originalAmount'], ['Outstanding amount (INR)', 'outstandingAmount'],
  ['Notes', 'notes'],
];

const metadataFields: readonly Field<RecordMeta>[] = [
  ['Record ID', 'id'], ['Created', 'createdAt'], ['Updated', 'updatedAt'],
];

export const pdfRecordFields = [
  { section: 'Bank accounts', fields: [...bankFields, ...metadataFields] },
  { section: 'Loans', fields: [...loanFields, ...metadataFields] },
] as const;

function card<T extends RecordMeta>(section: string, record: T, fields: readonly Field<T>[], name: string): PdfNode {
  const values = [...fields, ...metadataFields] as readonly Field<T>[];
  const estimatedLength = values.reduce((total, [, key]) => total + String(record[key] ?? '').length, 0);
  const maySpanPages = estimatedLength > 900;
  const heading = `${section} • ${name}${maySpanPages ? ' (continued on later pages if needed)' : ''}`;
  const body: unknown[][] = [[
    { text: heading, colSpan: 2, bold: true, wordBreak: 'break-all', fillColor: '#e9f3f7', margin: [7, 6, 7, 6] }, {},
  ]];
  for (const [label, key] of values) {
    const value = record[key];
    if (value === undefined) continue;
    const display = key === 'originalAmount' || key === 'outstandingAmount' ? `₹${value}` : String(value);
    body.push([
      { text: label, color: '#536b79', margin: [7, 4, 7, 4] },
      { text: display, wordBreak: 'break-all', margin: [7, 4, 7, 4] },
    ]);
  }
  return {
    table: { headerRows: 1, widths: [130, '*'], body },
    unbreakable: !maySpanPages,
    layout: { hLineColor: '#d6e1e6', vLineColor: '#d6e1e6' },
    margin: [0, 0, 0, 14],
  };
}

export function buildR1PdfDefinition(vault: VaultV1, generatedAt: string): PdfDefinition {
  const content: PdfNode[] = [
    { text: 'Family Vault', fontSize: 20, bold: true, margin: [0, 0, 0, 5] },
    { text: `Generated ${generatedAt}`, fontSize: 9, margin: [0, 0, 0, 8] },
    { text: 'Readable personal information — this PDF is not encrypted. Keep it in a protected location.', color: '#7c4523', fontSize: 9, margin: [0, 0, 0, 16] },
  ];
  if (vault.bankAccounts.length) content.push(...vault.bankAccounts.map((record) => card('Bank accounts', record, bankFields, record.institutionName)));
  else content.push({ text: 'Bank accounts', bold: true }, { text: 'No bank accounts recorded', margin: [0, 4, 0, 16] });
  if (vault.loans.length) content.push(...vault.loans.map((record) => card('Loans', record, loanFields, record.loanName)));
  else content.push({ text: 'Loans', bold: true }, { text: 'No loans recorded', margin: [0, 4, 0, 16] });
  return {
    pageSize: 'A4', pageOrientation: 'portrait', pageMargins: [38, 43, 38, 48],
    defaultStyle: { font: 'NotoSans', fontSize: 9, lineHeight: 1.2 }, content,
    footer: (page, count) => ({
      columns: [
        { text: `Vault ${vault.vaultId}`, alignment: 'left' },
        { text: `Page ${page} of ${count}`, alignment: 'right' },
      ],
      margin: [38, 0, 38, 0], fontSize: 7, color: '#536b79',
    }),
  };
}
