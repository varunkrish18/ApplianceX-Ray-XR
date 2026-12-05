import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, AlertTriangle, Info, ChevronRight, Stethoscope, Award, CheckCircle2 } from 'lucide-react';
import { applianceApi } from '../services/api.js';
import {
  indexHierarchy,
  getBreadcrumbChain,
  getAllAssemblyIds,
  getDescendantIds
} from '../engine/hierarchyEngine.js';
import { diagnoseSymptom } from '../engine/symptomDiagnoser.js';
import { REPAIR_CHALLENGES } from '../engine/repairChallenges.js';
import ApplianceViewport3D from './ApplianceViewport3D.jsx';
import HierarchyTreePanel from './HierarchyTreePanel.jsx';
import ComponentInfoPanel from './ComponentInfoPanel.jsx';
import DisassemblyToolbar from './DisassemblyToolbar.jsx';

export default function ExplorerPage({
  modelId,
  requestedManufacturer,
  requestedModelNumber,
  customPayload,
  onBack
}) {
  const [payload, setPayload] = useState(customPayload || null);
  const [loading, setLoading] = useState(!customPayload);
  const [error, setError] = useState('');

  const [selectedId, setSelectedId] = useState(customPayload?.rootComponent?.id || null);
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [extractedIds, setExtractedIds] = useState(() => new Set());
  const [showConnections, setShowConnections] = useState(true);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);
  const [tourActive, setTourActive] = useState(false);
  const [symptomQuery, setSymptomQuery] = useState('');
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeStepIdx, setChallengeStepIdx] = useState(0);

  useEffect(() => {
    if (customPayload) {
      setPayload(customPayload);
      setSelectedId(customPayload.rootComponent?.id || null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function loadExploration() {
      setLoading(true);
      setError('');
      try {
        const data = await applianceApi.fetchExplorationPayload(
          modelId,
          requestedManufacturer,
          requestedModelNumber
        );
        if (!cancelled) {
          setPayload(data);
          setSelectedId(data.rootComponent?.id || null);
          setExpandedIds(new Set());
          setExtractedIds(new Set());
          setFocusTrigger(0);
          setResetCameraTrigger(1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load 3D appliance hierarchy.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadExploration();
    return () => {
      cancelled = true;
    };
  }, [modelId, requestedManufacturer, requestedModelNumber, customPayload]);

  const hierarchyIndex = useMemo(() => {
    if (!payload?.rootComponent) {
      return { byId: new Map(), byNodeName: new Map(), allNodes: [] };
    }
    return indexHierarchy(payload.rootComponent);
  }, [payload]);

  // Guided Teardown Tour Effect
  useEffect(() => {
    if (!tourActive || !hierarchyIndex.allNodes.length) return;
    const tourNodes = hierarchyIndex.allNodes.filter((n) => n.hierarchyLevel <= 2);
    let step = 0;
    const timer = setInterval(() => {
      if (step >= tourNodes.length) {
        setTourActive(false);
        setExpandedIds(new Set());
        setExtractedIds(new Set());
        setResetCameraTrigger((c) => c + 1);
        return;
      }
      const target = tourNodes[step];
      if (target.hierarchyLevel === 1) {
        setExtractedIds((prev) => new Set(prev).add(target.id));
        setExpandedIds((prev) => new Set(prev).add(target.id));
      } else if (target.hierarchyLevel === 2 && target.children?.length > 0) {
        setExpandedIds((prev) => new Set(prev).add(target.id));
      }
      setSelectedId(target.id);
      setFocusTrigger((c) => c + 1);
      step += 1;
    }, 2800);

    return () => clearInterval(timer);
  }, [tourActive, hierarchyIndex]);

  const selectedNode = selectedId ? hierarchyIndex.byId.get(selectedId) : null;
  const activeChallenge = payload?.model?.categorySlug
    ? REPAIR_CHALLENGES[payload.model.categorySlug] || null
    : null;

  // Advance Repair Challenge when user selects the required 3D node
  useEffect(() => {
    if (!challengeOpen || !activeChallenge || !selectedNode) return;
    const expected = activeChallenge.steps[challengeStepIdx];
    if (expected && selectedNode.objectNodeName === expected.nodeName) {
      setChallengeStepIdx((prev) => Math.min(prev + 1, activeChallenge.steps.length));
    }
  }, [challengeOpen, activeChallenge, challengeStepIdx, selectedNode]);
  const diagnosisResults = useMemo(() => {
    if (!symptomQuery.trim()) return [];
    return diagnoseSymptom(symptomQuery, hierarchyIndex.allNodes);
  }, [symptomQuery, hierarchyIndex]);
  const breadcrumbs = useMemo(() => {
    if (!selectedId) return [];
    return getBreadcrumbChain(hierarchyIndex.byId, selectedId);
  }, [hierarchyIndex, selectedId]);

  const explodeNode = (targetId) => {
    const node = hierarchyIndex.byId.get(targetId);
    if (!node) return;
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;

    setExtractedIds((prev) => {
      const next = new Set(prev);
      if (node.hierarchyLevel === 1) {
        next.add(node.id);
      }
      return next;
    });

    if (hasChildren) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(node.id);
        return next;
      });
    }
    setSelectedId(node.id);
    setFocusTrigger((c) => c + 1);
  };

  const collapseNode = (targetId) => {
    const node = hierarchyIndex.byId.get(targetId);
    if (!node) return;

    // If leaf node is selected, collapse its parent assembly
    const assemblyToCollapse =
      node.children && node.children.length > 0
        ? node
        : node.parentId
          ? hierarchyIndex.byId.get(node.parentId)
          : null;

    if (!assemblyToCollapse) return;

    const descendantIds = getDescendantIds(assemblyToCollapse);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.delete(assemblyToCollapse.id);
      descendantIds.forEach((id) => next.delete(id));
      return next;
    });
    setExtractedIds((prev) => {
      const next = new Set(prev);
      next.delete(assemblyToCollapse.id);
      descendantIds.forEach((id) => next.delete(id));
      return next;
    });
  };

  const handleToggleExpandNode = (nodeId) => {
    const isCurrentlyExpanded = expandedIds.has(nodeId) || extractedIds.has(nodeId);
    if (isCurrentlyExpanded) {
      collapseNode(nodeId);
    } else {
      explodeNode(nodeId);
    }
  };

  const handleExplodeButton = () => {
    if (!selectedNode) return;
    // If root is selected, explode all level-1 assemblies
    if (selectedNode.hierarchyLevel === 0) {
      const level1Ids = (selectedNode.children || []).map((c) => c.id);
      setExtractedIds(new Set(level1Ids));
      setExpandedIds(new Set([selectedNode.id]));
      setResetCameraTrigger((c) => c + 1);
      return;
    }
    explodeNode(selectedNode.id);
  };

  const handleCollapseButton = () => {
    if (!selectedNode) return;
    collapseNode(selectedNode.id);
  };

  const handleReset = () => {
    setExpandedIds(new Set());
    setExtractedIds(new Set());
    if (payload?.rootComponent?.id) {
      setSelectedId(payload.rootComponent.id);
    }
    setResetCameraTrigger((c) => c + 1);
  };

  const handleFocus = () => {
    if (selectedId) {
      setFocusTrigger((c) => c + 1);
    }
  };

  const handleBackLevel = () => {
    if (!selectedNode?.parentId) return;
    collapseNode(selectedNode.id);
    setSelectedId(selectedNode.parentId);
    setFocusTrigger((c) => c + 1);
  };

  const handleExpandAll = () => {
    const allAsmIds = getAllAssemblyIds(hierarchyIndex.allNodes);
    const level1Ids = (payload?.rootComponent?.children || []).map((c) => c.id);
    setExpandedIds(new Set(allAsmIds));
    setExtractedIds(new Set(level1Ids));
    setResetCameraTrigger((c) => c + 1);
  };

  const handleDoubleClickComponent = (compId) => {
    setSelectedId(compId);
    setFocusTrigger((c) => c + 1);
  };

  if (loading) {
    return (
      <div className="explorer-loading-screen">
        <div className="loading-card">Loading 3D hierarchy and GLB geometry...</div>
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="explorer-loading-screen">
        <div className="status-banner status-banner-error">
          <AlertTriangle size={18} />
          <span>{error || 'Unable to load model.'}</span>
          <button type="button" className="btn-secondary" onClick={onBack}>
            Back to Selection
          </button>
        </div>
      </div>
    );
  }

  const canExplode =
    selectedNode &&
    (selectedNode.hierarchyLevel === 0 || (selectedNode.children && selectedNode.children.length > 0));
  const canCollapse =
    selectedNode &&
    (expandedIds.has(selectedNode.id) ||
      extractedIds.has(selectedNode.id) ||
      (selectedNode.parentId &&
        (expandedIds.has(selectedNode.parentId) || extractedIds.has(selectedNode.parentId))));

  return (
    <div className="explorer-shell">
      <header className="explorer-topbar">
        <div className="topbar-left">
          <button type="button" className="btn-back" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to Appliance Selection</span>
          </button>

          <div className="topbar-title-group">
            <span className="topbar-category">{payload.model.categoryName}</span>
            <h1>{payload.model.displayName}</h1>
          </div>
        </div>

        <div className="topbar-right">
          {activeChallenge && (
            <button
              type="button"
              className={`btn-challenge-toggle ${challengeOpen ? 'active' : ''}`}
              onClick={() => {
                setChallengeOpen((v) => !v);
                setChallengeStepIdx(0);
              }}
            >
              <Award size={15} />
              <span>{challengeOpen ? 'Close Challenge' : 'Repair Challenge'}</span>
            </button>
          )}
          {payload.model.isGeneric ? (
            <span className="badge-generic" title={payload.provenanceNotice}>
              GENERIC EDUCATIONAL MODEL
            </span>
          ) : (
            <span className="badge-exact">EXACT 3D MODEL</span>
          )}
        </div>
      </header>

      <div className="provenance-strip">
        <Info size={14} />
        <span>{payload.provenanceNotice}</span>
        {payload.model.asset?.sourceDescription && (
          <span className="asset-source-inline"> • Asset: {payload.model.asset.fileName}</span>
        )}
      </div>

      <div className="explorer-workspace">
        <div className="left-sidebar-col">
          <div className="diagnoser-box">
            <div className="diagnoser-title">
              <Stethoscope size={14} />
              <span>AI Symptom Diagnoser</span>
            </div>
            <input
              type="text"
              placeholder="e.g. drum shakes, won't drain, warm fridge..."
              value={symptomQuery}
              onChange={(e) => setSymptomQuery(e.target.value)}
            />
            {diagnosisResults.length > 0 && (
              <div className="diagnoser-results">
                {diagnosisResults.map((res) => (
                  <button
                    key={res.node.id}
                    type="button"
                    className="diagnoser-hit"
                    onClick={() => {
                      if (res.node.parentId) {
                        const parent = hierarchyIndex.byId.get(res.node.parentId);
                        if (parent?.hierarchyLevel === 1) {
                          setExtractedIds((prev) => new Set(prev).add(parent.id));
                          setExpandedIds((prev) => new Set(prev).add(parent.id));
                        } else if (parent) {
                          setExpandedIds((prev) => new Set(prev).add(parent.id));
                        }
                      }
                      setSelectedId(res.node.id);
                      setFocusTrigger((c) => c + 1);
                    }}
                  >
                    <div className="diag-hit-top">
                      <strong>{res.node.name}</strong>
                      <span className="diag-conf">{res.confidencePct}%</span>
                    </div>
                    <span className="diag-reason">{res.reasons.join(' • ') || 'Component role match'}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {challengeOpen && activeChallenge && (
            <div className="challenge-box">
              <div className="challenge-header">
                <Award size={14} />
                <span>{activeChallenge.title}</span>
              </div>
              <div className="challenge-steps">
                {activeChallenge.steps.map((st, idx) => {
                  const done = idx < challengeStepIdx;
                  const current = idx === challengeStepIdx;
                  return (
                    <div key={st.nodeName} className={`challenge-step ${done ? 'done' : current ? 'current' : ''}`}>
                      {done && <CheckCircle2 size={13} />}
                      <span>{st.prompt}</span>
                    </div>
                  );
                })}
              </div>
              {challengeStepIdx >= activeChallenge.steps.length && (
                <div className="challenge-complete">Repair Inspection Complete!</div>
              )}
            </div>
          )}

          <HierarchyTreePanel
            rootComponent={payload.rootComponent}
            totalComponents={payload.totalComponents}
            maxDepth={payload.maxDepth}
            selectedId={selectedId}
            expandedIds={expandedIds}
            extractedIds={extractedIds}
            onSelect={setSelectedId}
            onToggleExpandNode={handleToggleExpandNode}
          />
        </div>

        <main className="viewport-column">
          <div className="breadcrumb-bar" aria-label="Assembly breadcrumb">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.id}>
                {idx > 0 && <ChevronRight size={13} className="crumb-sep" />}
                <button
                  type="button"
                  className={`crumb-btn ${crumb.id === selectedId ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedId(crumb.id);
                    setFocusTrigger((c) => c + 1);
                  }}
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            ))}
          </div>

          <ApplianceViewport3D
            assetUrl={payload.model.asset.assetUrl}
            categorySlug={payload.model.categorySlug}
            hierarchyIndex={hierarchyIndex}
            selectedId={selectedId}
            expandedIds={expandedIds}
            extractedIds={extractedIds}
            showConnections={showConnections}
            tourActive={tourActive}
            onToggleTour={() => setTourActive((v) => !v)}
            focusTrigger={focusTrigger}
            resetCameraTrigger={resetCameraTrigger}
            onSelectComponent={(id) => {
              setTourActive(false);
              setSelectedId(id);
            }}
            onDoubleClickComponent={(id) => {
              setTourActive(false);
              handleDoubleClickComponent(id);
            }}
          />

          <DisassemblyToolbar
            selectedNode={selectedNode}
            canGoBack={Boolean(selectedNode?.parentId)}
            canExplode={Boolean(canExplode)}
            canCollapse={Boolean(canCollapse)}
            showConnections={showConnections}
            onExplode={handleExplodeButton}
            onCollapse={handleCollapseButton}
            onReset={handleReset}
            onFocus={handleFocus}
            onBackLevel={handleBackLevel}
            onExpandAll={handleExpandAll}
            onToggleConnections={() => setShowConnections((v) => !v)}
          />
        </main>

        <ComponentInfoPanel
          selectedNode={selectedNode}
          hierarchyIndex={hierarchyIndex}
          isGenericModel={payload.model.isGeneric}
          onSelectComponent={(id) => {
            setSelectedId(id);
            setFocusTrigger((c) => c + 1);
          }}
          onExplodeSelected={explodeNode}
        />
      </div>
    </div>
  );
}
