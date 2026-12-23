import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './lib/install';
import { store } from './data/store';
import { ContentProvider } from './context/ContentContext';
import './styles/base.css';
import './styles/site.css';
import './styles/motion.css';

store.init().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <ContentProvider>
          <App />
        </ContentProvider>
      </BrowserRouter>
    </StrictMode>,
  );
});

// Permite instalar el panel como aplicación (computador y celular).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
