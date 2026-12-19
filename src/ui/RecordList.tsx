import type { BankAccount, Loan } from '../vault/model';
import type { Category } from './CategoryTabs';

export function RecordList({ category, records, onAdd, onView }: {
  category: Category;
  records: BankAccount[] | Loan[];
  onAdd: () => void;
  onView: (id: string) => void;
}) {
  const isBank = category === 'bank';
  return <section aria-label={isBank ? 'Bank account records' : 'Loan records'}>
    <div className="section-head"><h2>{isBank ? 'Bank accounts' : 'Loans'}</h2><button className="primary" onClick={onAdd}>{isBank ? 'Add bank account' : 'Add loan'}</button></div>
    {records.length === 0 ? <p className="empty">{isBank ? 'No bank accounts recorded' : 'No loans recorded'}</p> :
      <ul className="record-list">{records.map((record) => <li key={record.id}>
        <span>{isBank ? (record as BankAccount).institutionName : (record as Loan).loanName}</span>
        <button onClick={() => onView(record.id)} aria-label={isBank ? 'View bank account' : 'View loan'}>View details</button>
      </li>)}</ul>}
  </section>;
}
