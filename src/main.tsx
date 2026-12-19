import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold">Family Vault</h1>
    </main>
  </StrictMode>,
);
