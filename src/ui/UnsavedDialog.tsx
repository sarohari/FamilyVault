import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

export function UnsavedDialog({ title, children, actions }: { title: string; children: ReactNode; actions: { label: string; onClick: () => void; primary?: boolean }[] }) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = backdropRef.current;
    const parent = backdrop?.parentElement;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const siblings = parent ? Array.from(parent.children).filter((child) => child !== backdrop) : [];
    const previousInert = siblings.map((element) => element.hasAttribute('inert'));
    siblings.forEach((element) => element.setAttribute('inert', ''));
    dialogRef.current?.querySelector('button')?.focus();
    return () => {
      siblings.forEach((element, index) => {
        if (!previousInert[index]) element.removeAttribute('inert');
      });
      if (previousFocus?.isConnected) previousFocus.focus();
      else document.querySelector<HTMLElement>('main button')?.focus();
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      actions[0]?.onClick();
    } else if (event.key === 'Tab') {
      const buttons = Array.from(dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
      if (!buttons.length) return;
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.shiftKey ? (current <= 0 ? buttons.length - 1 : current - 1) : (current + 1) % buttons.length;
      event.preventDefault();
      buttons[next].focus();
    }
  }

  return <div className="dialog-backdrop" ref={backdropRef}><div className="dialog" ref={dialogRef} role="dialog" aria-modal="true" aria-label={title} onKeyDown={handleKeyDown}>
    <h2>{title}</h2><p>{children}</p><div className="dialog-actions">{actions.map((action) => <button key={action.label} className={action.primary ? 'primary' : ''} onClick={action.onClick}>{action.label}</button>)}</div>
  </div></div>;
}
