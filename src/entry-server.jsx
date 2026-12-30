import React from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { UserProvider } from './context/UserContext';

// Renders one URL to static HTML, waiting for lazy routes to resolve.
export const renderPage = async (url) => {
  const helmetContext = {};
  const errors = [];
  const { prelude } = await prerender(
    <HelmetProvider context={helmetContext}>
      <UserProvider>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </UserProvider>
    </HelmetProvider>,
    // Long pages would otherwise arrive in a hidden box that only a script opens
    { onError: (error) => errors.push(error), progressiveChunkSize: Infinity }
  );
  const html = await new Response(prelude).text();
  if (errors.length > 0) throw errors[0];

  const { helmet } = helmetContext;
  const head = ['title', 'meta', 'link', 'script']
    .map((key) => helmet[key].toString())
    .filter(Boolean)
    .join('\n    ');
  return { html, head };
};
