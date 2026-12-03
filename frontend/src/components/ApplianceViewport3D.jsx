import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  ContactShadows,
  MeshReflectorMaterial,
  Grid,
  Html,
  Line,
  useGLTF
} from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { computeNodeTargetOffset } from '../engine/hierarchyEngine.js';
import { enhanceMaterialForRealism } from '../engine/pbrMaterials.js';

function RealLifeRoomEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(roomEnv, 0.04);
    const prevEnv = scene.environment;
    scene.environment = renderTarget.texture;
    scene.environmentIntensity = 0.88;
    return () => {
      scene.environment = prevEnv;
      renderTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function resolveComponentFromObject(obj, byNodeName) {
  let curr = obj;
  while (curr) {
    if (curr.name && byNodeName.has(curr.name)) {
      return byNodeName.get(curr.name);
    }
    curr = curr.parent;
  }
  return null;
}

function ApplianceSceneContent({
  assetUrl,
  hierarchyIndex,
  selectedId,
  expandedIds,
  extractedIds,
  showConnections,
  xrayMode,
  wireframeMode,
  focusTrigger,
  resetCameraTrigger,
  onSelectComponent,
  onDoubleClickComponent
}) {
  const gltf = useGLTF(assetUrl);
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [connectionLines, setConnectionLines] = useState([]);

  // Clone scene and apply procedural PBR material realism
  const sceneRoot = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material) {
          obj.material = enhanceMaterialForRealism(obj.material.clone());
          obj.userData.origEmissive = obj.material.emissive
            ? obj.material.emissive.clone()
            : new THREE.Color(0x000000);
          obj.userData.origEmissiveIntensity = obj.material.emissiveIntensity ?? 0;
          obj.userData.origOpacity = obj.material.opacity ?? 1.0;
          obj.userData.origTransparent = obj.material.transparent ?? false;
          obj.userData.origDepthWrite = obj.material.depthWrite ?? true;
        }
      }
    });
    return cloned;
  }, [gltf.scene]);

  const nodeObjectMap = useMemo(() => {
    const map = new Map();
    sceneRoot.traverse((obj) => {
      if (obj.name && hierarchyIndex.byNodeName.has(obj.name)) {
        if (!obj.userData.restPos) {
          obj.userData.restPos = obj.position.clone();
        }
        map.set(obj.name, obj);
      }
    });
    return map;
  }, [sceneRoot, hierarchyIndex]);

  const cameraAnimRef = useRef({
    active: false,
    targetPos: new THREE.Vector3(0, 0, 0),
    camPos: new THREE.Vector3(1.38, 0.78, 1.72)
  });

  useEffect(() => {
    if (!focusTrigger || !selectedId) return;
    const comp = hierarchyIndex.byId.get(selectedId);
    if (!comp) return;
    const obj = nodeObjectMap.get(comp.objectNodeName);
    if (!obj) return;

    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxDim = Math.max(size.x, size.y, size.z, 0.14);
    const dist = Math.min(Math.max(maxDim * 2.4, 0.40), 2.8);

    const dir = new THREE.Vector3().subVectors(camera.position, controlsRef.current?.target || center);
    if (dir.lengthSq() < 0.001) dir.set(0.7, 0.45, 1.0);
    dir.normalize();

    cameraAnimRef.current = {
      active: true,
      targetPos: center.clone(),
      camPos: center.clone().addScaledVector(dir, dist)
    };
  }, [focusTrigger, selectedId, hierarchyIndex, nodeObjectMap, camera]);

  useEffect(() => {
    if (!resetCameraTrigger) return;
    cameraAnimRef.current = {
      active: true,
      targetPos: new THREE.Vector3(0, 0, 0),
      camPos: new THREE.Vector3(1.38, 0.78, 1.72)
    };
  }, [resetCameraTrigger]);

  const selectedNode = selectedId ? hierarchyIndex.byId.get(selectedId) : null;
  const connectedIds = useMemo(() => {
    const set = new Set();
    if (selectedNode?.connections) {
      selectedNode.connections.forEach((c) => set.add(c.connectedComponentId));
    }
    return set;
  }, [selectedNode]);

  // Subtle CAD emissive highlight + X-Ray Shell & Wireframe modes
  useEffect(() => {
    sceneRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const ownerComp = resolveComponentFromObject(obj, hierarchyIndex.byNodeName);
      const isSelected = ownerComp && ownerComp.id === selectedId;
      const isHovered = ownerComp && hoveredNode && ownerComp.id === hoveredNode.id;
      const isConnected = ownerComp && showConnections && connectedIds.has(ownerComp.id);

      const origEmissive = obj.userData.origEmissive || new THREE.Color(0x000000);
      const origIntensity = obj.userData.origEmissiveIntensity ?? 0;

      // X-Ray Shell: make level-1 outer enclosures/cabinets translucent so internal parts shine through
      const nodeName = (ownerComp?.objectNodeName || '').toLowerCase();
      const isOuterShell =
        nodeName.includes('cabinet') ||
        nodeName.includes('top_worktop') ||
        nodeName.includes('front_panel') ||
        nodeName.includes('porthole_frame') ||
        nodeName.includes('rear_service') ||
        nodeName.includes('insulated_shell') ||
        nodeName.includes('door') ||
        nodeName.includes('bezel') ||
        nodeName.includes('enclosure') ||
        nodeName.includes('intake_grille');

      if (xrayMode && isOuterShell && !isSelected) {
        obj.material.transparent = true;
        obj.material.opacity = 0.18;
        obj.material.depthWrite = false;
      } else {
        obj.material.transparent = obj.userData.origTransparent ?? false;
        obj.material.opacity = obj.userData.origOpacity ?? 1.0;
        obj.material.depthWrite = obj.userData.origDepthWrite ?? true;
      }

      obj.material.wireframe = Boolean(wireframeMode);

      if (isSelected) {
        obj.material.emissive.setHex(0x0ea5e9);
        obj.material.emissiveIntensity = 0.24;
      } else if (isHovered) {
        obj.material.emissive.setHex(0x38bdf8);
        obj.material.emissiveIntensity = 0.16;
      } else if (isConnected) {
        obj.material.emissive.setHex(0x14b8a6);
        obj.material.emissiveIntensity = 0.14;
      } else {
        obj.material.emissive.copy(origEmissive);
        obj.material.emissiveIntensity = origIntensity;
      }
      obj.material.needsUpdate = true;
    });
  }, [sceneRoot, hierarchyIndex, selectedId, hoveredNode, connectedIds, showConnections, xrayMode, wireframeMode]);

  useFrame((_, delta) => {
    const damp = 1 - Math.exp(-8.5 * Math.min(delta, 0.05));

    hierarchyIndex.allNodes.forEach((node) => {
      const obj = nodeObjectMap.get(node.objectNodeName);
      if (!obj || !obj.userData.restPos) return;
      const [dx, dy, dz] = computeNodeTargetOffset(node, expandedIds, extractedIds);
      const targetX = obj.userData.restPos.x + dx;
      const targetY = obj.userData.restPos.y + dy;
      const targetZ = obj.userData.restPos.z + dz;

      obj.position.x += (targetX - obj.position.x) * damp;
      obj.position.y += (targetY - obj.position.y) * damp;
      obj.position.z += (targetZ - obj.position.z) * damp;
    });

    if (cameraAnimRef.current.active && controlsRef.current) {
      camera.position.lerp(cameraAnimRef.current.camPos, damp);
      controlsRef.current.target.lerp(cameraAnimRef.current.targetPos, damp);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(cameraAnimRef.current.camPos) < 0.01 &&
        controlsRef.current.target.distanceTo(cameraAnimRef.current.targetPos) < 0.01
      ) {
        cameraAnimRef.current.active = false;
      }
    }

    if (showConnections && selectedNode?.connections?.length) {
      const srcObj = nodeObjectMap.get(selectedNode.objectNodeName);
      if (srcObj) {
        const srcBox = new THREE.Box3().setFromObject(srcObj);
        if (!srcBox.isEmpty()) {
          const srcCenter = new THREE.Vector3();
          srcBox.getCenter(srcCenter);

          const nextLines = [];
          for (const conn of selectedNode.connections) {
            const tgtObj = nodeObjectMap.get(conn.connectedObjectNodeName);
            if (!tgtObj) continue;
            const tgtBox = new THREE.Box3().setFromObject(tgtObj);
            if (tgtBox.isEmpty()) continue;
            const tgtCenter = new THREE.Vector3();
            tgtBox.getCenter(tgtCenter);
            nextLines.push({
              id: conn.connectionId,
              points: [
                [srcCenter.x, srcCenter.y, srcCenter.z],
                [tgtCenter.x, tgtCenter.y, tgtCenter.z]
              ]
            });
          }
          setConnectionLines(nextLines);
        }
      }
    } else if (connectionLines.length > 0) {
      setConnectionLines([]);
    }
  });

  const handlePointerMove = (e) => {
    e.stopPropagation();
    const comp = resolveComponentFromObject(e.object, hierarchyIndex.byNodeName);
    if (comp) {
      setHoveredNode({ id: comp.id, name: comp.name, point: [e.point.x, e.point.y, e.point.z] });
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = () => {
    setHoveredNode(null);
    document.body.style.cursor = 'default';
  };

  const handleClick = (e) => {
    e.stopPropagation();
    const comp = resolveComponentFromObject(e.object, hierarchyIndex.byNodeName);
    if (comp) {
      onSelectComponent(comp.id);
    }
  };

  const handleDoubleClick = (e) => {
    e.stopPropagation();
    const comp = resolveComponentFromObject(e.object, hierarchyIndex.byNodeName);
    if (comp) {
      onDoubleClickComponent(comp.id);
    }
  };

  return (
    <>
      <color attach="background" args={['#141923']} />
      <fog attach="fog" args={['#141923', 4.8, 12]} />

      <RealLifeRoomEnvironment />

      {/* Natural Studio Key, Warm Bounce & Cool Rim Lighting */}
      <ambientLight intensity={0.22} />
      <directionalLight
        position={[2.8, 4.6, 3.8]}
        intensity={1.55}
        color="#fff9f0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[-3.2, 2.0, -2.5]} intensity={0.65} color="#cfe8ff" />
      <spotLight position={[0.4, 3.0, -3.0]} intensity={0.85} angle={0.55} penumbra={0.85} color="#e2e8f0" />

      <primitive
        object={sceneRoot}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      />

      {showConnections &&
        connectionLines.map((line) => (
          <Line
            key={line.id}
            points={line.points}
            color="#2dd4bf"
            lineWidth={2.0}
            dashed
            dashSize={0.03}
            gapSize={0.015}
          />
        ))}

      {hoveredNode && (
        <Html position={hoveredNode.point} center distanceFactor={2.5} style={{ pointerEvents: 'none' }}>
          <div className="viewport-hover-tooltip">{hoveredNode.name}</div>
        </Html>
      )}

      {/* Real-life Satin Studio Floor with Soft Reflections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.462, 0]} receiveShadow>
        <circleGeometry args={[8, 64]} />
        <MeshReflectorMaterial
          blur={[300, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={18}
          roughness={0.78}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#171d28"
          metalness={0.18}
          mirror={0.35}
        />
      </mesh>
      {(xrayMode || wireframeMode) && (
        <Grid
          position={[0, -0.459, 0]}
          args={[10, 10]}
          cellSize={0.2}
          cellThickness={0.5}
          cellColor="#1e293b"
          sectionSize={1.0}
          sectionThickness={1.0}
          sectionColor="#334155"
          fadeDistance={7}
          fadeStrength={1.5}
        />
      )}
      <ContactShadows position={[0, -0.456, 0]} opacity={0.62} scale={4.2} blur={1.6} far={2.2} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={0.32}
        maxDistance={6.0}
        onStart={() => {
          cameraAnimRef.current.active = false;
        }}
      />
    </>
  );
}

export default function ApplianceViewport3D(props) {
  const [xrayMode, setXrayMode] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);

  return (
    <div className="viewport-canvas-wrap">
      <div className="viewport-overlay-toggles">
        <button
          type="button"
          className={`overlay-pill-btn ${xrayMode ? 'active' : ''}`}
          onClick={() => setXrayMode((v) => !v)}
          title="Make outer cabinet translucent to inspect internal components"
        >
          X-Ray Shell
        </button>
        <button
          type="button"
          className={`overlay-pill-btn ${wireframeMode ? 'active' : ''}`}
          onClick={() => setWireframeMode((v) => !v)}
          title="Toggle CAD wireframe mesh overlay"
        >
          Wireframe
        </button>
      </div>

      <Canvas
        shadows
        camera={{ position: [1.38, 0.78, 1.72], fov: 40 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15
        }}
      >
        <React.Suspense
          fallback={
            <Html center>
              <div className="viewport-loading-pill">Loading High-Detail 3D GLB Assembly...</div>
            </Html>
          }
        >
          <ApplianceSceneContent {...props} xrayMode={xrayMode} wireframeMode={wireframeMode} />
        </React.Suspense>
      </Canvas>
      <div className="viewport-controls-hint">
        Left-drag: Rotate • Right-drag: Pan • Scroll: Zoom • Click: Select • Double-click: Focus
      </div>
    </div>
  );
}
