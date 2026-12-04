import React, { Suspense, lazy, useEffect, useState } from 'react';
import HomePage from './components/HomePage.jsx';
import { applianceApi } from './services/api.js';

const ExplorerPage = lazy(() => import('./components/ExplorerPage.jsx'));
const StudioAuthoringPage = lazy(() => import('./components/StudioAuthoringPage.jsx'));

export default function App() {
  const [categories, setCategories] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [apiError, setApiError] = useState('');

  const [viewMode, setViewMode] = useState('home'); // 'home' | 'explorer' | 'studio'
  const [activeSession, setActiveSession] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      setLoadingCategories(true);
      setApiError('');
      try {
        const [cats, mfgs] = await Promise.all([
          applianceApi.fetchCategories(),
          applianceApi.fetchManufacturers()
        ]);
        if (!cancelled) {
          setCategories(cats);
          setManufacturers(mfgs);
        }
      } catch (err) {
        if (!cancelled) {
          setApiError(err.message || 'Could not reach Spring Boot backend on port 8080.');
        }
      } finally {
        if (!cancelled) setLoadingCategories(false);
      }
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLaunchModel = (modelId, requestedManufacturer, requestedModelNumber) => {
    setActiveSession({
      modelId,
      requestedManufacturer: requestedManufacturer || '',
      requestedModelNumber: requestedModelNumber || '',
      customPayload: null
    });
    setViewMode('explorer');
  };

  const handleLaunchCustomPayload = (customPayload) => {
    setActiveSession({
      modelId: null,
      requestedManufacturer: 'Custom Upload',
      requestedModelNumber: customPayload.model.displayName,
      customPayload
    });
    setViewMode('explorer');
  };

  const handleBackToSelection = () => {
    setActiveSession(null);
    setViewMode('home');
  };

  if (viewMode === 'studio') {
    return (
      <Suspense fallback={<div className="explorer-loading-screen"><div className="loading-card">Loading TeardownLab Studio...</div></div>}>
        <StudioAuthoringPage
          onBack={handleBackToSelection}
          onLaunchCustomPayload={handleLaunchCustomPayload}
        />
      </Suspense>
    );
  }

  if (viewMode === 'explorer' && activeSession) {
    return (
      <Suspense fallback={<div className="explorer-loading-screen"><div className="loading-card">Loading 3D Explorer Engine...</div></div>}>
        <ExplorerPage
          modelId={activeSession.modelId}
          requestedManufacturer={activeSession.requestedManufacturer}
          requestedModelNumber={activeSession.requestedModelNumber}
          customPayload={activeSession.customPayload}
          onBack={handleBackToSelection}
        />
      </Suspense>
    );
  }

  return (
    <HomePage
      categories={categories}
      manufacturers={manufacturers}
      loadingCategories={loadingCategories}
      apiError={apiError}
      onLaunchModel={handleLaunchModel}
      onOpenStudio={() => setViewMode('studio')}
    />
  );
}
