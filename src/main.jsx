import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

try {
  const root = document.getElementById('root');
  createRoot(root).render(<App />);
  // Ocultar fallback si todo OK
  window.__hideAppFallback?.();
} catch (e) {
  const m = document.getElementById('err-msg');
  if (m) { m.style.display = 'block'; m.textContent = 'Error React: ' + e.message; }
  console.error(e);
}
