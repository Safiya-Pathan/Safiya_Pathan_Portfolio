import React, { Suspense, lazy, useEffect, useState } from 'react';
import Overlay from './ui/Overlay.jsx';
import TextVersion from './ui/TextVersion.jsx';
import Site from './ui/Site.jsx';
import { STOPS } from './stops.js';

const Studio = lazy(() => import('./scene/Studio.jsx'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function App() {
  const [textMode, setTextMode] = useState(() => location.hash === '#text');
  const [webgl] = useState(hasWebGL);

  useEffect(() => {
    const onHash = () => setTextMode(location.hash === '#text');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (textMode || !webgl) return <TextVersion noWebGL={!webgl} />;

  return (
    <>
      <div className="stage" aria-hidden="true">
        <Suspense fallback={null}>
          <Studio />
        </Suspense>
      </div>
      {/* The tall scroll track that drives the camera. */}
      <div className="track" style={{ height: `${STOPS.length * 120}vh` }} />
      <Site />
      <Overlay />
    </>
  );
}
