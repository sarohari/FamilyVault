import type { ReactNode } from 'react';

export function UnsavedDialog({ title, children, actions }: { title: string; children: ReactNode; actions: { label: string; onClick: () => void; primary?: boolean }[] }) {
  return <div className="dialog-backdrop"><div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
    <h2>{title}</h2><p>{children}</p><div className="dialog-actions">{actions.map((action) => <button key={action.label} className={action.primary ? 'primary' : ''} onClick={action.onClick}>{action.label}</button>)}</div>
  </div></div>;
}
