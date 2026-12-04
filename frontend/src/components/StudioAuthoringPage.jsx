import React, { useState } from 'react';
import { ArrowLeft, Upload, Layers, Play, Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';

function extractHierarchyFromGltf(gltfScene, fileName) {
  let idCounter = 1;
  const rootName = fileName.replace(/\.(glb|gltf)$/i, '');

  // Compute overall bounding box to scale smart default explode offsets
  const rootBox = new THREE.Box3().setFromObject(gltfScene);
  const rootCenter = new THREE.Vector3();
  const rootSize = new THREE.Vector3();
  rootBox.getCenter(rootCenter);
  rootBox.getSize(rootSize);
  const scaleRef = Math.max(rootSize.x, rootSize.y, rootSize.z, 0.5);

  function buildNode(obj, parentId, level) {
    const id = idCounter++;
    const rawName = (obj.name || `Part_${id}`).trim();
    const hasMeshDescendant = obj.isMesh || obj.children.some((c) => c.isMesh || c.children.length > 0);
    if (!hasMeshDescendant) return null;

    // Compute radial explode offset away from center
    const box = new THREE.Box3().setFromObject(obj);
    const c = new THREE.Vector3();
    if (!box.isEmpty()) box.getCenter(c);
    const dir = c.clone().sub(rootCenter);
    if (dir.lengthSq() < 0.0001) dir.set(0, 0.25, 0.25);
    dir.normalize();
    const mag = level === 0 ? 0 : scaleRef * (level === 1 ? 0.45 : 0.28);

    const children = [];
    for (const childObj of obj.children) {
      // Skip pure empty wrapper if only 1 child? Keep full tree!
      const built = buildNode(childObj, id, level + 1);
      if (built) children.push(built);
    }

    return {
      id,
      componentCode: `custom_${id}_${rawName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      objectNodeName: obj.name || rawName,
      name: rawName.replaceAll('_', ' '),
      parentId,
      parentName: null,
      childIds: children.map((ch) => ch.id),
      hierarchyLevel: level,
      isAssembly: children.length > 0,
      whatItDoes: `Custom 3D component "${rawName}" extracted from ${fileName}.`,
      howItWorks: 'Edit this description in the TeardownLab Studio inspector.',
      materialInfo: 'User-imported glTF 2.0 geometry',
      commonFailureCauses: 'Not yet specified — add failure diagnostics in Studio.',
      failureSymptoms: 'Not yet specified.',
      maintenanceInfo: 'Inspect physical mounting and clearances.',
      infoSourceType: 'USER_AUTHORED',
      explodeOffset: [
        Number((dir.x * mag).toFixed(3)),
        Number((dir.y * mag).toFixed(3)),
        Number((dir.z * mag).toFixed(3))
      ],
      extractOffset: level === 1
        ? [Number((dir.x * mag * 1.1).toFixed(3)), Number((dir.y * mag * 1.1).toFixed(3)), Number((dir.z * mag * 1.1).toFixed(3))]
        : [0, 0, 0],
      connections: [],
      children
    };
  }

  // Ensure every node has a unique name for Three.js raycast lookup
  let unnamed = 1;
  gltfScene.traverse((o) => {
    if (!o.name) o.name = `Node_${unnamed++}`;
  });

  const root = buildNode(gltfScene, null, 0);
  if (root) {
    root.name = rootName;
  }
  return root;
}

function flattenNodes(node, list = []) {
  if (!node) return list;
  list.push(node);
  (node.children || []).forEach((c) => flattenNodes(c, list));
  return list;
}

export default function StudioAuthoringPage({ onBack, onLaunchCustomPayload }) {
  const [machineTitle, setMachineTitle] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('Custom Machine');
  const [fileName, setFileName] = useState('');
  const [blobUrl, setBlobUrl] = useState('');
  const [rootNode, setRootNode] = useState(null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [parseError, setParseError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');

  const allNodes = rootNode ? flattenNodes(rootNode, []) : [];
  const selectedNode = allNodes.find((n) => n.id === selectedNodeId) || null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError('');
    setSaveStatus('');
    setFileName(file.name);
    if (!machineTitle) {
      setMachineTitle(file.name.replace(/\.(glb|gltf)$/i, '').replace(/[_-]+/g, ' '));
    }

    const url = URL.createObjectURL(file);
    setBlobUrl(url);

    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const tree = extractHierarchyFromGltf(gltf.scene, file.name);
        if (!tree) {
          setParseError('No 3D meshes found in this GLB file.');
          return;
        }
        setRootNode(tree);
        setSelectedNodeId(tree.id);
      },
      undefined,
      (err) => {
        setParseError(`Failed to parse GLB: ${err?.message || 'Invalid glTF 2.0 binary.'}`);
      }
    );
  };

  const updateSelectedField = (field, value) => {
    if (!rootNode || !selectedNodeId) return;
    function patchTree(node) {
      if (node.id === selectedNodeId) {
        return { ...node, [field]: value };
      }
      return {
        ...node,
        children: (node.children || []).map(patchTree)
      };
    }
    setRootNode(patchTree(rootNode));
  };

  const handleLaunchExplorer = () => {
    if (!rootNode || !blobUrl) return;
    const maxDepth = allNodes.reduce((m, n) => Math.max(m, n.hierarchyLevel), 0);
    const payload = {
      model: {
        id: Date.now(),
        categorySlug: 'custom-machine',
        categoryName: categoryLabel || 'Custom Machine',
        manufacturerName: 'User Authored',
        modelNumber: 'CUSTOM-GLB',
        displayName: machineTitle || fileName,
        isGeneric: false,
        exact3dAvailable: true,
        notes: 'User-imported GLB assembly authored in TeardownLab Studio.',
        asset: {
          id: 999,
          assetCode: 'CUSTOM_UPLOAD',
          fileName,
          assetUrl: blobUrl,
          fileFormat: 'GLB',
          sourceDescription: `User-uploaded 3D asset (${fileName})`,
          detailLevelSummary: `${allNodes.length} auto-detected 3D nodes across ${maxDepth + 1} hierarchy levels.`,
          maxHierarchyDepth: maxDepth,
          selectablePartCount: allNodes.length
        }
      },
      requestedManufacturer: 'User Authored',
      requestedModelNumber: fileName,
      provenanceNotice: `CUSTOM USER-UPLOADED GLB (${fileName}) — Parsed in-browser via TeardownLab Authoring Studio.`,
      totalComponents: allNodes.length,
      maxDepth,
      rootComponent: rootNode,
      connectionEdges: []
    };
    onLaunchCustomPayload(payload);
  };

  const handleSaveToBackend = async () => {
    if (!rootNode) return;
    setSaveStatus('Saving hierarchy to Spring Boot /api/models/register...');
    try {
      const res = await fetch('/api/models/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categorySlug: 'washing-machine',
          manufacturerName: 'Custom Studio',
          modelNumber: fileName.replace(/\.(glb|gltf)$/i, '').toUpperCase().slice(0, 32),
          displayName: machineTitle || fileName,
          isGeneric: false,
          exact3dAvailable: true,
          notes: 'Registered via TeardownLab GLB Studio',
          assetCode: `STUDIO_${Date.now()}`,
          assetFileName: fileName,
          assetUrl: `/models/${fileName}`,
          assetSourceDescription: `Authored in TeardownLab Studio from ${fileName}`,
          assetDetailSummary: `${allNodes.length} selectable nodes`,
          maxHierarchyDepth: allNodes.reduce((m, n) => Math.max(m, n.hierarchyLevel), 0),
          selectablePartCount: allNodes.length,
          components: allNodes.map((n, idx) => ({
            componentCode: n.componentCode,
            parentComponentCode: n.parentId
              ? allNodes.find((p) => p.id === n.parentId)?.componentCode || null
              : null,
            objectNodeName: n.objectNodeName,
            name: n.name,
            hierarchyLevel: n.hierarchyLevel,
            displayOrder: idx + 1,
            isAssembly: n.isAssembly,
            whatItDoes: n.whatItDoes,
            howItWorks: n.howItWorks,
            materialInfo: n.materialInfo,
            commonFailureCauses: n.commonFailureCauses,
            failureSymptoms: n.failureSymptoms,
            maintenanceInfo: n.maintenanceInfo,
            infoSourceType: 'USER_AUTHORED',
            explodeOffset: n.explodeOffset,
            extractOffset: n.extractOffset
          }))
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSaveStatus('Saved to backend database! Place the .glb in assets-storage/ to serve permanently.');
    } catch {
      setSaveStatus('Backend API offline (GitHub Pages static mode) — click "Launch in 3D Explorer" to test live in-browser!');
    }
  };

  return (
    <div className="studio-shell">
      <header className="explorer-topbar">
        <div className="topbar-left">
          <button type="button" className="btn-back" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>
          <div className="topbar-title-group">
            <span className="topbar-category">TeardownLab Studio</span>
            <h1>Universal GLB Hierarchy Authoring</h1>
          </div>
        </div>
        <div className="topbar-right">
          {rootNode && (
            <div className="studio-top-actions">
              <button type="button" className="btn-secondary" onClick={handleSaveToBackend}>
                <Save size={15} />
                <span>Register in Backend</span>
              </button>
              <button type="button" className="btn-primary" onClick={handleLaunchExplorer}>
                <Play size={15} />
                <span>Launch in 3D Explorer</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="studio-main">
        <div className="studio-upload-card">
          <div className="studio-upload-left">
            <h2>Upload Any Machine 3D Model (.glb / .gltf)</h2>
            <p>
              Import any multi-part glTF 2.0 asset (EV battery, drone, engine, medical device, or custom appliance).
              TeardownLab automatically extracts its node hierarchy and computes radial disassembly vectors.
            </p>
          </div>
          <label className="studio-file-btn">
            <Upload size={18} />
            <span>{fileName ? `Loaded: ${fileName}` : 'Choose .GLB File'}</span>
            <input type="file" accept=".glb,.gltf" onChange={handleFileChange} hidden />
          </label>
        </div>

        {parseError && (
          <div className="status-banner status-banner-error">
            <AlertTriangle size={18} />
            <span>{parseError}</span>
          </div>
        )}
        {saveStatus && (
          <div className="status-banner studio-status-note">
            <CheckCircle2 size={18} />
            <span>{saveStatus}</span>
          </div>
        )}

        {rootNode && (
          <div className="studio-editor-grid">
            <div className="studio-tree-pane">
              <div className="panel-header">
                <h3>Auto-Detected 3D Nodes ({allNodes.length})</h3>
              </div>
              <div className="tree-scroll">
                {allNodes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={`studio-node-row ${n.id === selectedNodeId ? 'selected' : ''}`}
                    style={{ paddingLeft: `${12 + n.hierarchyLevel * 16}px` }}
                    onClick={() => setSelectedNodeId(n.id)}
                  >
                    <Layers size={13} />
                    <span>{n.name}</span>
                    <span className="studio-lvl-tag">L{n.hierarchyLevel}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-inspector-pane">
              {selectedNode ? (
                <div className="studio-form">
                  <div className="studio-meta-row">
                    <div className="form-field">
                      <label>Machine Title</label>
                      <input
                        type="text"
                        value={machineTitle}
                        onChange={(e) => setMachineTitle(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Domain / Category</label>
                      <input
                        type="text"
                        value={categoryLabel}
                        onChange={(e) => setCategoryLabel(e.target.value)}
                      />
                    </div>
                  </div>

                  <h3>Editing Node: {selectedNode.objectNodeName}</h3>

                  <div className="form-field">
                    <label>Display Name</label>
                    <input
                      type="text"
                      value={selectedNode.name}
                      onChange={(e) => updateSelectedField('name', e.target.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label>What It Does</label>
                    <textarea
                      rows={2}
                      value={selectedNode.whatItDoes}
                      onChange={(e) => updateSelectedField('whatItDoes', e.target.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label>How It Works</label>
                    <textarea
                      rows={2}
                      value={selectedNode.howItWorks}
                      onChange={(e) => updateSelectedField('howItWorks', e.target.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label>Material</label>
                    <input
                      type="text"
                      value={selectedNode.materialInfo || ''}
                      onChange={(e) => updateSelectedField('materialInfo', e.target.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label>Failure Symptoms (used by AI Symptom Diagnoser)</label>
                    <input
                      type="text"
                      value={selectedNode.failureSymptoms || ''}
                      onChange={(e) => updateSelectedField('failureSymptoms', e.target.value)}
                    />
                  </div>

                  <div className="studio-offset-row">
                    <div className="form-field">
                      <label>Explode Offset X (m)</label>
                      <input
                        type="number"
                        step="0.05"
                        value={selectedNode.explodeOffset?.[0] || 0}
                        onChange={(e) =>
                          updateSelectedField('explodeOffset', [
                            parseFloat(e.target.value) || 0,
                            selectedNode.explodeOffset?.[1] || 0,
                            selectedNode.explodeOffset?.[2] || 0
                          ])
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label>Explode Offset Y (m)</label>
                      <input
                        type="number"
                        step="0.05"
                        value={selectedNode.explodeOffset?.[1] || 0}
                        onChange={(e) =>
                          updateSelectedField('explodeOffset', [
                            selectedNode.explodeOffset?.[0] || 0,
                            parseFloat(e.target.value) || 0,
                            selectedNode.explodeOffset?.[2] || 0
                          ])
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label>Explode Offset Z (m)</label>
                      <input
                        type="number"
                        step="0.05"
                        value={selectedNode.explodeOffset?.[2] || 0}
                        onChange={(e) =>
                          updateSelectedField('explodeOffset', [
                            selectedNode.explodeOffset?.[0] || 0,
                            selectedNode.explodeOffset?.[1] || 0,
                            parseFloat(e.target.value) || 0
                          ])
                        }
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="info-empty">Select a node on the left to edit its metadata and explode vector.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
