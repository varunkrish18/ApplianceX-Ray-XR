import React, { useEffect, useState } from 'react';
import HomePage from './components/HomePage.jsx';
import ExplorerPage from './components/ExplorerPage.jsx';
import { applianceApi } from './services/api.js';

export default function App() {
  const [categories, setCategories] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [apiError, setApiError] = useState('');

  // Active 3D Exploration Session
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
      requestedModelNumber: requestedModelNumber || ''
    });
  };

  const handleBackToSelection = () => {
    setActiveSession(null);
  };

  if (activeSession) {
    return (
      <ExplorerPage
        modelId={activeSession.modelId}
        requestedManufacturer={activeSession.requestedManufacturer}
        requestedModelNumber={activeSession.requestedModelNumber}
        onBack={handleBackToSelection}
      />
    );
  }

  return (
    <HomePage
      categories={categories}
      manufacturers={manufacturers}
      loadingCategories={loadingCategories}
      apiError={apiError}
      onLaunchModel={handleLaunchModel}
    />
  );
}
