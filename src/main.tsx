import React, { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const TypeA1BlueprintValidation = React.lazy(
  () => import('./components/dev/TypeA1BlueprintValidation')
);

function isTypeA1ValidationRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const { pathname, hash, search } = window.location;
  const params = new URLSearchParams(search);
  return (
    pathname === '/dev/type-a1-validation' ||
    hash === '#/dev/type-a1-validation' ||
    params.get('dev') === 'type-a1-validation'
  );
}

const rootElement = document.getElementById('root')!;

createRoot(rootElement).render(
  isTypeA1ValidationRoute() ? (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
          Loading Type A(1) Blueprint Validation...
        </div>
      }
    >
      <TypeA1BlueprintValidation />
    </Suspense>
  ) : (
    <App />
  )
);
