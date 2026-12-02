import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Ignore third-party browser extension injection errors (e.g. MetaMask inpage.js inside preview iframes)
const isThirdPartyExtensionError = (text?: string, source?: string) => {
  const m = String(text || '');
  const s = String(source || '');
  return (
    s.startsWith('chrome-extension://') ||
    s.startsWith('moz-extension://') ||
    m.includes('Failed to connect to MetaMask') ||
    m.includes('chrome-extension://')
  );
};

window.addEventListener(
  'unhandledrejection',
  (event) => {
    const reason: any = event.reason;
    const msg = reason?.message || String(reason || '');
    const stack = reason?.stack || '';
    if (isThirdPartyExtensionError(msg, stack) || isThirdPartyExtensionError(stack, stack)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
