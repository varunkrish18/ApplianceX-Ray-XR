import React from 'react';
import {
  Cpu,
  Wrench,
  AlertCircle,
  Activity,
  GitMerge,
  Layers,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';

export default function ComponentInfoPanel({
  selectedNode,
  hierarchyIndex,
  isGenericModel,
  onSelectComponent,
  onExplodeSelected
}) {
  if (!selectedNode) {
    return (
      <aside className="panel-right" aria-label="Component information">
        <div className="info-empty">Click any 3D component or hierarchy item to inspect it.</div>
      </aside>
    );
  }

  const parentNode = selectedNode.parentId ? hierarchyIndex.byId.get(selectedNode.parentId) : null;
  const childNodes = Array.isArray(selectedNode.children) ? selectedNode.children : [];
  const connections = Array.isArray(selectedNode.connections) ? selectedNode.connections : [];

  return (
    <aside className="panel-right" aria-label="Component information">
      <div className="panel-header info-header">
        <div className="info-badges-row">
          <span className="level-badge">Level {selectedNode.hierarchyLevel}</span>
          {selectedNode.isAssembly && <span className="assembly-badge">Sub-Assembly</span>}
          <span className="source-badge">
            {isGenericModel || selectedNode.infoSourceType === 'EDUCATIONAL_GENERIC'
              ? 'Educational / Generic Info'
              : 'Manufacturer Spec'}
          </span>
        </div>
        <h2>{selectedNode.name}</h2>
        <div className="node-code-line">Node ID: {selectedNode.objectNodeName}</div>
      </div>

      <div className="info-scroll">
        {/* Parent & Child Navigation */}
        <section className="info-block">
          <div className="info-block-title">
            <Layers size={15} />
            <span>Hierarchy Relationships</span>
          </div>

          <div className="rel-row">
            <span className="rel-label">Parent:</span>
            {parentNode ? (
              <button type="button" className="rel-link-btn" onClick={() => onSelectComponent(parentNode.id)}>
                {parentNode.name}
              </button>
            ) : (
              <span className="rel-none">Top-level Root Assembly</span>
            )}
          </div>

          <div className="rel-children">
            <span className="rel-label">Child Components ({childNodes.length}):</span>
            {childNodes.length > 0 ? (
              <div className="child-pill-list">
                {childNodes.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    className="child-pill-btn"
                    onClick={() => onSelectComponent(child.id)}
                  >
                    <span>{child.name}</span>
                    <ChevronRight size={12} />
                  </button>
                ))}
              </div>
            ) : (
              <span className="rel-none">Leaf component (no modeled sub-parts)</span>
            )}
          </div>

          {childNodes.length > 0 && selectedNode.hierarchyLevel > 0 && (
            <button type="button" className="btn-inline-explode" onClick={() => onExplodeSelected(selectedNode.id)}>
              Separate / Expand {selectedNode.name}
            </button>
          )}
        </section>

        <section className="info-block">
          <div className="info-block-title">
            <Cpu size={15} />
            <span>What It Does</span>
          </div>
          <p>{selectedNode.whatItDoes}</p>
        </section>

        <section className="info-block">
          <div className="info-block-title">
            <Activity size={15} />
            <span>How It Works</span>
          </div>
          <p>{selectedNode.howItWorks}</p>
        </section>

        <section className="info-block">
          <div className="info-block-title">
            <Layers size={15} />
            <span>Material (Typical / Known)</span>
          </div>
          <p>{selectedNode.materialInfo || 'Not specified for this educational assembly.'}</p>
        </section>

        <section className="info-block">
          <div className="info-block-title">
            <GitMerge size={15} />
            <span>Connected Components ({connections.length})</span>
          </div>
          {connections.length > 0 ? (
            <ul className="connection-list">
              {connections.map((conn) => (
                <li key={`${conn.connectionId}-${conn.connectedComponentId}`} className="connection-item">
                  <div className="conn-top">
                    <button
                      type="button"
                      className="rel-link-btn"
                      onClick={() => onSelectComponent(conn.connectedComponentId)}
                    >
                      {conn.connectedComponentName}
                    </button>
                    <span className="conn-type-tag">{conn.connectionType.replaceAll('_', ' ')}</span>
                  </div>
                  <p className="conn-desc">{conn.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rel-none">No direct cross-component links recorded at this level.</p>
          )}
        </section>

        <section className="info-block">
          <div className="info-block-title">
            <AlertCircle size={15} />
            <span>Common Failure Causes</span>
          </div>
          <p>{selectedNode.commonFailureCauses || 'No common failure data recorded.'}</p>
        </section>

        <section className="info-block">
          <div className="info-block-title">
            <ShieldAlert size={15} />
            <span>Symptoms of Failure</span>
          </div>
          <p>{selectedNode.failureSymptoms || 'No failure symptom data recorded.'}</p>
        </section>

        <section className="info-block">
          <div className="info-block-title">
            <Wrench size={15} />
            <span>Maintenance Information</span>
          </div>
          <p>{selectedNode.maintenanceInfo || 'Follow general manufacturer safety guidelines.'}</p>
        </section>
      </div>
    </aside>
  );
}
