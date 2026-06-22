import React, { Suspense } from 'react';
import useStore from './store.js';
import GalleryScreen from './components/GalleryScreen.jsx';
import ModelViewer from './components/ModelViewer.jsx';
import ViewerUI from './components/ViewerUI.jsx';

export default function App() {
  const activeModel = useStore((s) => s.activeModel);

  if (!activeModel) {
    return <GalleryScreen />;
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <ModelViewer modelConfig={activeModel} />
      <ViewerUI modelConfig={activeModel} />
    </div>
  );
}
