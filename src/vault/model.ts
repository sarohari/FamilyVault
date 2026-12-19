export interface RecordMeta {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface BankAccount extends RecordMeta {
  institutionName: string;
  accountName?: string;
  accountType?: string;
  accountNumber?: string;
  branch?: string;
  nomineeName?: string;
  notes?: string;
}

export interface Loan extends RecordMeta {
  lenderName: string;
  loanName: string;
  loanNumber?: string;
  loanType?: string;
  loanStartDate?: string;
  originalAmount?: string;
  outstandingAmount?: string;
  notes?: string;
}

export interface VaultV1 {
  schemaVersion: 1;
  vaultId: string;
  bankAccounts: BankAccount[];
  loans: Loan[];
}
