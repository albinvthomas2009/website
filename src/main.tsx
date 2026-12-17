import React, { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const TypeA1BlueprintValidation = React.lazy(
  () => import('./components/dev/TypeA1BlueprintValidation')
);

const TypeA1ThreeDPreview = React.lazy(
  () => import('./components/dev/TypeA1ThreeDPreview')
);

function getDevRoute(): 'type-a1-validation' | 'type-a1-3d' | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const devParam = params.get('dev');
  if (devParam === 'type-a1-validation') return 'type-a1-validation';
  if (devParam === 'type-a1-3d') return 'type-a1-3d';
  return null;
}

const rootElement = document.getElementById('root')!;
const devRoute = getDevRoute();

createRoot(rootElement).render(
  devRoute === 'type-a1-validation' ? (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
          Loading Type A(1) Blueprint Validation...
        </div>
      }
    >
      <TypeA1BlueprintValidation />
    </Suspense>
  ) : devRoute === 'type-a1-3d' ? (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-slate-600">
          Loading Type A(1) 3D Procedural Model Preview...
        </div>
      }
    >
      <TypeA1ThreeDPreview />
    </Suspense>
  ) : (
    <App />
  )
);
