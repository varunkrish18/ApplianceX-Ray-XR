import React, { useState } from 'react';
import {
  Search,
  Layers,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Cpu,
  Wind,
  Tv,
  ThermometerSnowflake,
  Disc,
  Info,
  ShieldCheck
} from 'lucide-react';
import ProvenanceModal from './ProvenanceModal.jsx';

function getCategoryIcon(iconName) {
  switch (iconName) {
    case 'washer':
      return <Disc size={24} />;
    case 'fridge':
      return <ThermometerSnowflake size={24} />;
    case 'tv':
      return <Tv size={24} />;
    case 'ac':
      return <Wind size={24} />;
    default:
      return <Cpu size={24} />;
  }
}

export default function HomePage({
  categories,
  manufacturers,
  loadingCategories,
  apiError,
  onLaunchModel,
  onOpenStudio
}) {
  const [selectedSlug, setSelectedSlug] = useState('washing-machine');
  const [manufacturer, setManufacturer] = useState('Samsung');
  const [modelNumber, setModelNumber] = useState('WW80T504DAN');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [showProvenance, setShowProvenance] = useState(false);

  const activeCategory =
    categories.find((c) => c.slug === selectedSlug) || categories[0] || null;

  const handleSelectCategory = (cat) => {
    setSelectedSlug(cat.slug);
    setSearchResult(null);
    setSearchError('');
    if (cat.exampleModels && cat.exampleModels.length > 0) {
      setManufacturer(cat.exampleModels[0].manufacturer);
      setModelNumber(cat.exampleModels[0].modelNumber);
    } else {
      setManufacturer('');
      setModelNumber('');
    }
  };

  const handleExampleClick = (example) => {
    setManufacturer(example.manufacturer);
    setModelNumber(example.modelNumber);
    setSearchResult(null);
    setSearchError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlug) return;
    if (!manufacturer.trim() || !modelNumber.trim()) {
      setSearchError('Please enter both a manufacturer name and an exact model number.');
      return;
    }

    setSearching(true);
    setSearchError('');
    try {
      const { applianceApi } = await import('../services/api.js');
      const res = await applianceApi.searchModel({
        categorySlug: selectedSlug,
        manufacturer: manufacturer.trim(),
        modelNumber: modelNumber.trim()
      });
      setSearchResult(res);
    } catch (err) {
      setSearchError(err.message || 'Unable to query backend model search service.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="home-shell">
      <header className="home-header">
        <div className="brand-badge">
          <Layers size={18} />
          <span>TeardownLab • Hierarchical 3D Machine Disassembly &amp; Diagnostics</span>
        </div>
        <h1 className="home-title">ApplianceX-Ray XR</h1>
        <p className="home-subtitle">
          Explore internal machine architectures down to individual subcomponents, run real-time cutaway
          simulations, diagnose symptoms, or upload your own 3D <code>.glb</code> model in TeardownLab Studio.
        </p>
        <div className="home-header-actions">
          <button type="button" className="btn-studio-launch" onClick={onOpenStudio}>
            <Cpu size={16} />
            <span>Open GLB Authoring Studio (Upload Any Machine)</span>
            <ArrowRight size={16} />
          </button>
          <button type="button" className="btn-provenance" onClick={() => setShowProvenance(true)}>
            <ShieldCheck size={15} />
            <span>Provenance &amp; Limitations</span>
          </button>
        </div>
      </header>
      <ProvenanceModal open={showProvenance} onClose={() => setShowProvenance(false)} />

      <main className="home-main">
        {apiError && (
          <div className="status-banner status-banner-error" role="alert">
            <AlertTriangle size={18} />
            <span>Backend connection error: {apiError}</span>
          </div>
        )}

        <section className="home-section">
          <div className="section-heading">
            <h2>1. Select Appliance Category</h2>
            <span className="section-hint">Choose one of the four supported appliance architectures</span>
          </div>

          {loadingCategories ? (
            <div className="loading-card">Connecting to ApplianceX-Ray XR API...</div>
          ) : (
            <div className="category-grid">
              {categories.map((cat) => {
                const isSelected = cat.slug === selectedSlug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    className={`category-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectCategory(cat)}
                    aria-pressed={isSelected}
                  >
                    <div className="category-card-top">
                      <div className="category-icon">{getCategoryIcon(cat.iconName)}</div>
                      {cat.generic3dReady ? (
                        <span className="pill pill-ready">
                          {cat.genericPartCount} 3D Parts • {cat.genericMaxDepth + 1} Levels
                        </span>
                      ) : (
                        <span className="pill pill-pending">Catalog Ready</span>
                      )}
                    </div>
                    <h3>{cat.name}</h3>
                    <p>{cat.shortDescription}</p>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="home-section search-panel">
          <div className="section-heading">
            <h2>2. Enter Manufacturer &amp; Exact Model Number</h2>
            <span className="section-hint">
              Exact CAD models are verified strictly; generic educational assemblies are always labelled clearly
            </span>
          </div>

          <form className="model-search-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="category-readonly">Selected Category</label>
              <input
                id="category-readonly"
                type="text"
                value={activeCategory ? activeCategory.name : ''}
                readOnly
                className="input-readonly"
              />
            </div>

            <div className="form-field">
              <label htmlFor="manufacturer-input">Company / Manufacturer</label>
              <input
                id="manufacturer-input"
                type="text"
                list="manufacturer-suggestions"
                placeholder="e.g. Samsung, LG, Bosch, Sony, Daikin"
                value={manufacturer}
                onChange={(e) => {
                  setManufacturer(e.target.value);
                  setSearchResult(null);
                }}
              />
              <datalist id="manufacturer-suggestions">
                {manufacturers.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>

            <div className="form-field">
              <label htmlFor="model-input">Exact Model Number</label>
              <input
                id="model-input"
                type="text"
                placeholder="e.g. WW80T504DAN"
                value={modelNumber}
                onChange={(e) => {
                  setModelNumber(e.target.value);
                  setSearchResult(null);
                }}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary btn-search" disabled={searching || loadingCategories}>
                <Search size={18} />
                <span>{searching ? 'Checking Model...' : 'Search / Explore'}</span>
              </button>
            </div>
          </form>

          {activeCategory?.exampleModels?.length > 0 && (
            <div className="example-chips">
              <span className="chips-label">Sample queries:</span>
              {activeCategory.exampleModels.map((ex) => (
                <button
                  key={`${ex.manufacturer}-${ex.modelNumber}`}
                  type="button"
                  className="chip-btn"
                  onClick={() => handleExampleClick(ex)}
                >
                  {ex.manufacturer} <strong>{ex.modelNumber}</strong>
                </button>
              ))}
            </div>
          )}

          {searchError && (
            <div className="status-banner status-banner-error" role="alert">
              <AlertTriangle size={18} />
              <span>{searchError}</span>
            </div>
          )}

          {searchResult && (
            <div className="search-result-box" role="region" aria-label="Model search result">
              {searchResult.exact3dModelAvailable && searchResult.exactModel ? (
                <div className="result-card result-exact">
                  <div className="result-header">
                    <CheckCircle2 size={22} className="icon-success" />
                    <div>
                      <h4>{searchResult.statusTitle}</h4>
                      <p>{searchResult.statusMessage}</p>
                    </div>
                  </div>
                  <div className="result-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() =>
                        onLaunchModel(
                          searchResult.exactModel.id,
                          searchResult.requestedManufacturer,
                          searchResult.requestedModelNumber
                        )
                      }
                    >
                      <span>Open Exact 3D Disassembly</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="result-card result-unavailable">
                  <div className="result-header">
                    <AlertTriangle size={22} className="icon-warning" />
                    <div>
                      <div className="unavailable-headline-row">
                        <h4>{searchResult.statusTitle}</h4>
                        <span className="queried-tag">
                          Queried: {searchResult.requestedManufacturer} {searchResult.requestedModelNumber}
                        </span>
                      </div>
                      <p>{searchResult.statusMessage}</p>
                    </div>
                  </div>

                  {searchResult.genericAlternativeModel ? (
                    <div className="generic-alternative-panel">
                      <div className="generic-alt-meta">
                        <div className="generic-badge-row">
                          <span className="badge-generic">GENERIC EDUCATIONAL MODEL</span>
                          <span className="asset-format-tag">
                            {searchResult.genericAlternativeModel.asset?.fileFormat || 'GLB'} •{' '}
                            {searchResult.genericAlternativeModel.asset?.selectablePartCount} Selectable 3D Nodes •{' '}
                            {(searchResult.genericAlternativeModel.asset?.maxHierarchyDepth || 0) + 1} Hierarchy Levels
                          </span>
                        </div>
                        <h5>{searchResult.genericAlternativeModel.displayName}</h5>
                        <p className="asset-detail-note">
                          <Info size={15} />
                          <span>{searchResult.genericAlternativeModel.asset?.detailLevelSummary}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        className="btn-primary btn-launch-generic"
                        onClick={() =>
                          onLaunchModel(
                            searchResult.genericAlternativeModel.id,
                            searchResult.requestedManufacturer,
                            searchResult.requestedModelNumber
                          )
                        }
                      >
                        <span>Load Generic Educational 3D Model</span>
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  ) : (
                    <div className="generic-unavailable-note">
                      Generic educational 3D asset for {searchResult.requestedCategoryName} is not yet registered.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
