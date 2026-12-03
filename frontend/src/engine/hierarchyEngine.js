/**
 * Recursive Component Hierarchy Engine
 * Indexes backend ComponentNodeDto trees and computes per-node 3D disassembly offsets.
 */

export function indexHierarchy(rootNode) {
  const byId = new Map();
  const byNodeName = new Map();
  const allNodes = [];

  function walk(node, depth = 0) {
    if (!node) return;
    const enriched = { ...node, depth };
    byId.set(node.id, enriched);
    if (node.objectNodeName) {
      byNodeName.set(node.objectNodeName, enriched);
    }
    allNodes.push(enriched);
    if (Array.isArray(node.children)) {
      node.children.forEach((child) => walk(child, depth + 1));
    }
  }

  walk(rootNode, 0);
  return { byId, byNodeName, allNodes };
}

export function getBreadcrumbChain(byId, selectedId) {
  const chain = [];
  let current = byId.get(selectedId);
  while (current) {
    chain.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : null;
  }
  return chain;
}

export function getAllAssemblyIds(allNodes) {
  return allNodes.filter((n) => n.isAssembly || (n.children && n.children.length > 0)).map((n) => n.id);
}

export function getDescendantIds(node) {
  const ids = [];
  function walk(n) {
    if (!n || !n.children) return;
    for (const child of n.children) {
      ids.push(child.id);
      walk(child);
    }
  }
  walk(node);
  return ids;
}

/**
 * Computes the local target offset [dx, dy, dz] for a node relative to its rest position.
 * - If the node's parent is in `expandedIds`, the node moves by its `explodeOffset`.
 * - If the node itself is in `extractedIds`, it also moves by its `extractOffset`.
 */
export function computeNodeTargetOffset(node, expandedIds, extractedIds) {
  let dx = 0;
  let dy = 0;
  let dz = 0;

  if (node.parentId && expandedIds.has(node.parentId) && Array.isArray(node.explodeOffset)) {
    dx += node.explodeOffset[0] || 0;
    dy += node.explodeOffset[1] || 0;
    dz += node.explodeOffset[2] || 0;
  }

  if (extractedIds.has(node.id) && Array.isArray(node.extractOffset)) {
    dx += node.extractOffset[0] || 0;
    dy += node.extractOffset[1] || 0;
    dz += node.extractOffset[2] || 0;
  }

  return [dx, dy, dz];
}
