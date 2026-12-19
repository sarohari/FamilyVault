export type Category = 'bank' | 'loan';

export function CategoryTabs({ active, onSelect }: { active: Category; onSelect: (category: Category) => void }) {
  return <div className="category-tabs" role="tablist" aria-label="Record categories">
    <button role="tab" aria-selected={active === 'bank'} onClick={() => onSelect('bank')}>Bank accounts</button>
    <button role="tab" aria-selected={active === 'loan'} onClick={() => onSelect('loan')}>Loans</button>
  </div>;
}
