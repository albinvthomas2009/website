import React, { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const TypeA1BlueprintValidation = React.lazy(
  () => import('./components/dev/TypeA1BlueprintValidation')
);

function isTypeA1ValidationRoute(): boolean {
  if (!import.meta.env.DEV || typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('dev') === 'type-a1-validation';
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
