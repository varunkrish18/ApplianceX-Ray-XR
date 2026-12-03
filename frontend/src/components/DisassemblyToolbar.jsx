import React from 'react';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Crosshair,
  CornerUpLeft,
  Expand,
  GitMerge
} from 'lucide-react';

export default function DisassemblyToolbar({
  selectedNode,
  canGoBack,
  canExplode,
  canCollapse,
  showConnections,
  onExplode,
  onCollapse,
  onReset,
  onFocus,
  onBackLevel,
  onExpandAll,
  onToggleConnections
}) {
  return (
    <div className="bottom-toolbar" role="toolbar" aria-label="3D disassembly controls">
      <div className="toolbar-group">
        <button
          type="button"
          className="tool-btn tool-btn-primary"
          onClick={onExplode}
          disabled={!canExplode}
          title="Separate & expand selected assembly"
        >
          <Maximize2 size={16} />
          <span>Explode</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={onCollapse}
          disabled={!canCollapse}
          title="Collapse selected component or assembly"
        >
          <Minimize2 size={16} />
          <span>Collapse</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={onReset}
          title="Reset complete appliance assembly"
        >
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={onFocus}
          disabled={!selectedNode}
          title="Focus camera on selected component"
        >
          <Crosshair size={16} />
          <span>Focus</span>
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button
          type="button"
          className="tool-btn"
          onClick={onBackLevel}
          disabled={!canGoBack}
          title="Back to previous parent assembly"
        >
          <CornerUpLeft size={16} />
          <span>Parent Assembly</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={onExpandAll}
          title="Expand all available assembly levels"
        >
          <Expand size={16} />
          <span>Expand All</span>
        </button>

        <button
          type="button"
          className={`tool-btn ${showConnections ? 'tool-btn-active' : ''}`}
          onClick={onToggleConnections}
          title="Toggle 3D connection lines for selected component"
        >
          <GitMerge size={16} />
          <span>Connections</span>
        </button>
      </div>
    </div>
  );
}
