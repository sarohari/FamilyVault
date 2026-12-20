import { useState } from 'react';

export function FileActions({ onSave, onNew, onOpen, onPdf }: {
  onSave: () => void;
  onNew: () => void;
  onOpen: () => void;
  onPdf: () => void;
}) {
  const [more, setMore] = useState(false);
  const actions = <>
    <button onClick={onNew}>New vault</button>
    <button onClick={onOpen}>Open vault file</button>
    <button onClick={onPdf}>Download PDF</button>
  </>;
  return <div className="file-actions">
    <p className="export-warning">JSON and PDF downloads are unencrypted. Keep downloaded files in a protected location; older copies remain on your device.</p>
    <div className="file-action-row"><button className="primary save-action" onClick={onSave}>Save vault file</button><div className="desktop-actions">{actions}</div><div className="mobile-actions"><button aria-expanded={more} onClick={() => setMore(!more)}>More</button>{more && <div className="more-menu">{actions}</div>}</div></div>
  </div>;
}
