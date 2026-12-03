import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Layers, Box, Maximize2, Minimize2, Search } from 'lucide-react';

function TreeNode({
  node,
  selectedId,
  expandedIds,
  extractedIds,
  searchQuery,
  onSelect,
  onToggleExpandNode
}) {
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const isSelected = node.id === selectedId;
  const isExpanded = expandedIds.has(node.id) || extractedIds.has(node.id);

  // If searching, check if this node or any descendant matches
  const matchesQuery = (n, q) => {
    if (!q) return true;
    if (n.name.toLowerCase().includes(q) || n.componentCode.toLowerCase().includes(q)) return true;
    return Array.isArray(n.children) && n.children.some((c) => matchesQuery(c, q));
  };

  if (!matchesQuery(node, searchQuery)) return null;

  const [treeOpen, setTreeOpen] = useState(node.hierarchyLevel <= 1);
  const effectiveOpen = searchQuery ? true : treeOpen || isExpanded;

  return (
    <div className="tree-node-wrap">
      <div
        className={`tree-row ${isSelected ? 'selected' : ''} ${isExpanded ? 'exploded' : ''}`}
        style={{ paddingLeft: `${10 + node.hierarchyLevel * 14}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            className="tree-chevron-btn"
            onClick={(e) => {
              e.stopPropagation();
              setTreeOpen((prev) => !prev);
            }}
            aria-label={effectiveOpen ? `Collapse ${node.name} tree` : `Expand ${node.name} tree`}
          >
            {effectiveOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span className="tree-leaf-spacer" />
        )}

        <button
          type="button"
          className="tree-label-btn"
          onClick={() => onSelect(node.id)}
          title={node.name}
        >
          {hasChildren ? <Layers size={14} className="node-icon-asm" /> : <Box size={13} className="node-icon-part" />}
          <span className="tree-node-name">{node.name}</span>
        </button>

        {hasChildren && node.hierarchyLevel > 0 && (
          <button
            type="button"
            className={`tree-explode-pill ${isExpanded ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpandNode(node.id);
              setTreeOpen(true);
            }}
            title={isExpanded ? 'Collapse 3D sub-assembly' : 'Explode 3D sub-assembly'}
          >
            {isExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
        )}
      </div>

      {hasChildren && effectiveOpen && (
        <div className="tree-children">
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              selectedId={selectedId}
              expandedIds={expandedIds}
              extractedIds={extractedIds}
              searchQuery={searchQuery}
              onSelect={onSelect}
              onToggleExpandNode={onToggleExpandNode}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function HierarchyTreePanel({
  rootComponent,
  totalComponents,
  maxDepth,
  selectedId,
  expandedIds,
  extractedIds,
  onSelect,
  onToggleExpandNode
}) {
  const [filterText, setFilterText] = useState('');

  return (
    <aside className="panel-left" aria-label="Component hierarchy">
      <div className="panel-header">
        <div>
          <h3>Component Hierarchy</h3>
          <span className="panel-subtitle">
            {totalComponents} parts • {maxDepth + 1} levels
          </span>
        </div>
      </div>

      <div className="tree-search-box">
        <Search size={14} />
        <input
          type="text"
          placeholder="Filter components..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />
      </div>

      <div className="tree-scroll">
        {rootComponent && (
          <TreeNode
            node={rootComponent}
            selectedId={selectedId}
            expandedIds={expandedIds}
            extractedIds={extractedIds}
            searchQuery={filterText.trim().toLowerCase()}
            onSelect={onSelect}
            onToggleExpandNode={onToggleExpandNode}
          />
        )}
      </div>
    </aside>
  );
}
