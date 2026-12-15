import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { preloadRoute } from './routes/loaders';
import './styles/global.css';

import { UserProvider } from './context/UserContext';

// The HTML already contains prerendered content for crawlers and first paint.
// It is replaced (not hydrated) because pages depend on localStorage and random
// problems, which can never match the build-time markup.
const render = () => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <HelmetProvider>
        <UserProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </UserProvider>
      </HelmetProvider>
    </React.StrictMode>
  );
};

// Earlier versions kept the whole learner state in ?s=, which overwrote the
// progress of anyone who opened a shared link.
const url = new URL(window.location.href);
if (url.searchParams.has('s')) {
  url.searchParams.delete('s');
  window.history.replaceState(null, '', url);
}

const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
preloadRoute(pathname).catch(() => {}).then(render);
