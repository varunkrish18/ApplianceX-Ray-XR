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
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Play, Pause, Scissors, Compass, Volume2, VolumeX, Droplets, AlertOctagon, Glasses, Sun, Moon } from 'lucide-react';
import { computeNodeTargetOffset } from '../engine/hierarchyEngine.js';
import { enhanceMaterialForRealism } from '../engine/pbrMaterials.js';
import { computeTelemetry, getDefaultSimSpeed, getNodeSpinRule } from '../engine/simulationEngine.js';
import { getFaultsForCategory } from '../engine/faultSimulator.js';
import { soundEngine } from '../engine/soundEngine.js';
import FlowParticles3D from './FlowParticles3D.jsx';

function SwirlingWashWater({ isRunning, simSpeed }) {
  const waterRef = useRef(null);
  useFrame(({ clock }) => {
    if (!waterRef.current || !isRunning) return;
    const t = clock.getElapsedTime();
    waterRef.current.rotation.z = Math.sin(t * (2.5 + simSpeed * 5)) * 0.28;
    waterRef.current.position.y = -0.10 + Math.sin(t * 4.2) * 0.008;
  });
  return (
    <mesh ref={waterRef} position={[0, -0.10, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.195, 0.195, 0.24, 32, 1, false, 0, Math.PI]} />
      <meshPhysicalMaterial
        color="#7dd3fc"
        transparent
        opacity={isRunning ? 0.34 : 0.16}
        roughness={0.08}
        metalness={0.05}
        clearcoat={1.0}
        ior={1.333}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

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

function isCutawayTarget(nodeName) {
  const n = (nodeName || '').toLowerCase();
  return (
    n.includes('cabinet') ||
    n.includes('top_worktop') ||
    n.includes('front_panel') ||
    n.includes('porthole_frame') ||
    n.includes('rear_service') ||
    n.includes('outer_tub') ||
    n.includes('insulated_shell') ||
    n.includes('door') ||
    n.includes('comp_shell') ||
    n.includes('bezel') ||
    n.includes('enclosure') ||
    n.includes('intake_grille')
  );
}

function ApplianceSceneContent({
  assetUrl,
  categorySlug,
  hierarchyIndex,
  selectedId,
  expandedIds,
  extractedIds,
  showConnections,
  showFlows,
  activeFault,
  studioBright,
  xrayMode,
  wireframeMode,
  isRunning,
  simSpeed,
  cutawayPct,
  focusTrigger,
  resetCameraTrigger,
  onSelectComponent,
  onDoubleClickComponent,
  onTelemetryTick
}) {
  const gltf = useGLTF(assetUrl);
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [connectionLines, setConnectionLines] = useState([]);

  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 10), []);
  const spinAngleRef = useRef(0);
  const simClockRef = useRef(0);
  const lastHudUpdateRef = useRef(0);

  // Clone scene, apply PBR materials, and cache rest positions + geometric pivots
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
    sceneRoot.updateMatrixWorld(true);
    sceneRoot.traverse((obj) => {
      if (obj.name && hierarchyIndex.byNodeName.has(obj.name)) {
        if (!obj.userData.restPos) {
          obj.userData.restPos = obj.position.clone();
        }
        // Compute local geometric center pivot for accurate shaft spinning
        if (!obj.userData.localPivot) {
          const box = new THREE.Box3().setFromObject(obj);
          const worldCenter = new THREE.Vector3();
          if (!box.isEmpty()) {
            box.getCenter(worldCenter);
            if (obj.parent) {
              obj.parent.worldToLocal(worldCenter);
            }
          }
          obj.userData.localPivot = worldCenter;
        }
        map.set(obj.name, obj);
      }
    });
    return map;
  }, [sceneRoot, hierarchyIndex]);

  // Update hardware clipping plane from cutawayPct (0..100)
  useEffect(() => {
    if (cutawayPct <= 0) {
      clipPlane.constant = 10; // Disabled
    } else {
      // Slice smoothly from X = +0.72 down to -0.55
      clipPlane.constant = 0.72 - (cutawayPct / 100) * 1.27;
    }
  }, [cutawayPct, clipPlane]);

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

  // Apply X-Ray Shell, Wireframe, Cutaway Clipping Plane, and CAD Selection Highlights
  useEffect(() => {
    sceneRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const ownerComp = resolveComponentFromObject(obj, hierarchyIndex.byNodeName);
      const isSelected = ownerComp && ownerComp.id === selectedId;
      const isHovered = ownerComp && hoveredNode && ownerComp.id === hoveredNode.id;
      const isConnected = ownerComp && showConnections && connectedIds.has(ownerComp.id);

      const origEmissive = obj.userData.origEmissive || new THREE.Color(0x000000);
      const origIntensity = obj.userData.origEmissiveIntensity ?? 0;

      const nodeName = ownerComp?.objectNodeName || '';
      const shellTarget = isCutawayTarget(nodeName);

      // Hardware Cutaway Clipping Plane
      if (cutawayPct > 0 && shellTarget) {
        obj.material.clippingPlanes = [clipPlane];
        obj.material.clipShadows = true;
        obj.material.side = THREE.DoubleSide;
      } else {
        obj.material.clippingPlanes = null;
        obj.material.clipShadows = false;
      }

      if (xrayMode && shellTarget && !isSelected) {
        obj.material.transparent = true;
        obj.material.opacity = 0.16;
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
      } else if (activeFault && ownerComp?.objectNodeName === activeFault.targetNodeName) {
        obj.material.emissive.setHex(0xef4444);
        obj.material.emissiveIntensity = 0.72;
      } else if (activeFault?.id === 'tv_dead_backlight' && (ownerComp?.objectNodeName === 'tv_led_strips' || ownerComp?.objectNodeName === 'tv_polarizer_glass')) {
        obj.material.emissive.setHex(0x000000);
        obj.material.emissiveIntensity = 0.0;
      } else if ((obj.material.name || '').toLowerCase().includes('tv_screenpanel')) {
        obj.material.emissive.setHex(0xffffff);
        obj.material.emissiveIntensity = isRunning ? 0.68 : 0.04;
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
  }, [
    sceneRoot,
    hierarchyIndex,
    selectedId,
    hoveredNode,
    connectedIds,
    showConnections,
    activeFault,
    xrayMode,
    wireframeMode,
    cutawayPct,
    clipPlane
  ]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = 1 - Math.exp(-8.5 * delta);

    if (isRunning) {
      simClockRef.current += delta;
      spinAngleRef.current += delta * (1.5 + simSpeed * 14.0);
    }

    // Throttle React telemetry HUD updates to ~10 Hz
    if (simClockRef.current - lastHudUpdateRef.current > 0.1 || !isRunning) {
      if (isRunning || lastHudUpdateRef.current >= 0) {
        lastHudUpdateRef.current = isRunning ? simClockRef.current : -1;
        onTelemetryTick(computeTelemetry(categorySlug, isRunning, simSpeed, simClockRef.current));
      }
    }

    hierarchyIndex.allNodes.forEach((node) => {
      const obj = nodeObjectMap.get(node.objectNodeName);
      if (!obj || !obj.userData.restPos) return;

      const [dx, dy, dz] = computeNodeTargetOffset(node, expandedIds, extractedIds);
      let targetX = obj.userData.restPos.x + dx;
      let targetY = obj.userData.restPos.y + dy;
      const targetZ = obj.userData.restPos.z + dz;

      // Subtle mechanical suspension oscillation, fault wobble, & reciprocating piston
      if (isRunning) {
        if (activeFault?.wobbleNode === node.objectNodeName) {
          const w = activeFault.wobbleAmp || 0.014;
          targetX += Math.sin(simClockRef.current * 36) * w;
          targetY += Math.cos(simClockRef.current * 36) * w;
        } else if (node.objectNodeName === 'wm_drum_assembly') {
          const vib = 0.0022 * simSpeed;
          targetX += Math.sin(simClockRef.current * 24) * vib;
          targetY += Math.cos(simClockRef.current * 24) * vib;
        } else if (node.objectNodeName === 'rf_comp_piston_crank') {
          targetX += Math.sin(simClockRef.current * (10 + simSpeed * 18)) * 0.012;
        }
      }

      // Smoothly damp base disassembly position
      if (!obj.userData.currentOffset) {
        obj.userData.currentOffset = new THREE.Vector3(targetX, targetY, targetZ);
      } else {
        obj.userData.currentOffset.x += (targetX - obj.userData.currentOffset.x) * damp;
        obj.userData.currentOffset.y += (targetY - obj.userData.currentOffset.y) * damp;
        obj.userData.currentOffset.z += (targetZ - obj.userData.currentOffset.z) * damp;
      }

      const spinRule = getNodeSpinRule(node.objectNodeName);
      const isStalledByFault = activeFault?.stallNode === node.objectNodeName;
      if (spinRule && isRunning && !isStalledByFault && obj.userData.localPivot) {
        const angle = spinAngleRef.current * spinRule.factor;
        const pivot = obj.userData.localPivot;
        obj.rotation.set(0, 0, 0);
        obj.rotation[spinRule.axis] = angle;

        // Rotate around local geometric center so off-origin meshes spin dead-center
        const rotatedPivot = pivot.clone().applyEuler(obj.rotation);
        obj.position.set(
          obj.userData.currentOffset.x + (pivot.x - rotatedPivot.x),
          obj.userData.currentOffset.y + (pivot.y - rotatedPivot.y),
          obj.userData.currentOffset.z + (pivot.z - rotatedPivot.z)
        );
      } else if (node.objectNodeName === 'ac_swing_louvers' && isRunning && obj.userData.localPivot) {
        const osc = Math.sin(simClockRef.current * 2.2) * 0.35;
        const pivot = obj.userData.localPivot;
        obj.rotation.set(osc, 0, 0);
        const rotatedPivot = pivot.clone().applyEuler(obj.rotation);
        obj.position.set(
          obj.userData.currentOffset.x + (pivot.x - rotatedPivot.x),
          obj.userData.currentOffset.y + (pivot.y - rotatedPivot.y),
          obj.userData.currentOffset.z + (pivot.z - rotatedPivot.z)
        );
      } else {
        obj.rotation.set(0, 0, 0);
        obj.position.copy(obj.userData.currentOffset);
      }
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
      <color attach="background" args={[studioBright ? '#cbd5e1' : '#141923']} />
      <fog attach="fog" args={[studioBright ? '#cbd5e1' : '#141923', 4.8, 12]} />

      <RealLifeRoomEnvironment />

      <ambientLight intensity={studioBright ? 0.45 : 0.22} />
      <directionalLight
        position={[2.8, 4.6, 3.8]}
        intensity={studioBright ? 1.85 : 1.55}
        color="#fff9f0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[-3.2, 2.0, -2.5]} intensity={studioBright ? 0.95 : 0.65} color="#cfe8ff" />
      <spotLight position={[0.4, 3.0, -3.0]} intensity={0.85} angle={0.55} penumbra={0.85} color="#e2e8f0" />

      <primitive
        object={sceneRoot}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      />

      {categorySlug === 'washing-machine' && (
        <SwirlingWashWater isRunning={isRunning} simSpeed={simSpeed} />
      )}

      <FlowParticles3D
        categorySlug={categorySlug}
        visible={showFlows}
        isRunning={isRunning && !activeFault?.stallNode}
        simSpeed={simSpeed}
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

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.462, 0]} receiveShadow>
        <circleGeometry args={[8, 64]} />
        <MeshReflectorMaterial
          blur={[300, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={studioBright ? 8 : 18}
          roughness={0.78}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={studioBright ? '#b8c4d4' : '#171d28'}
          metalness={studioBright ? 0.08 : 0.18}
          mirror={studioBright ? 0.2 : 0.35}
        />
      </mesh>
      {(xrayMode || wireframeMode || cutawayPct > 0) && (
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

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={0.92} intensity={0.42} />
        <Vignette eskil={false} offset={0.24} darkness={0.42} />
      </EffectComposer>
    </>
  );
}

export default function ApplianceViewport3D({
  categorySlug,
  tourActive,
  onToggleTour,
  ...props
}) {
  const [xrayMode, setXrayMode] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [studioBright, setStudioBright] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState(() => getDefaultSimSpeed(categorySlug));
  const [cutawayPct, setCutawayPct] = useState(0);
  const [showFlows, setShowFlows] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [selectedFaultId, setSelectedFaultId] = useState('');
  const [xrNotice, setXrNotice] = useState('');
  const [telemetry, setTelemetry] = useState(() =>
    computeTelemetry(categorySlug, true, getDefaultSimSpeed(categorySlug), 0)
  );

  const faults = useMemo(() => getFaultsForCategory(categorySlug), [categorySlug]);
  const activeFault = useMemo(
    () => faults.find((f) => f.id === selectedFaultId) || null,
    [faults, selectedFaultId]
  );

  // Sync procedural Web Audio acoustics with simulation state
  useEffect(() => {
    soundEngine.updateContinuous(categorySlug, isRunning, simSpeed, Boolean(activeFault));
  }, [categorySlug, isRunning, simSpeed, activeFault, soundEnabled]);

  useEffect(() => {
    return () => {
      soundEngine.stopContinuous();
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    if (next) soundEngine.playClick(540);
  };

  const handleFaultChange = (faultId) => {
    setSelectedFaultId(faultId);
    const f = faults.find((item) => item.id === faultId);
    if (f && props.hierarchyIndex?.byNodeName?.has(f.targetNodeName)) {
      const comp = props.hierarchyIndex.byNodeName.get(f.targetNodeName);
      props.onSelectComponent(comp.id);
    }
  };

  const handleWebXR = async () => {
    if (!navigator.xr) {
      setXrNotice('WebXR requires an AR/VR-capable browser (Chrome Android ARCore or Meta Quest Browser).');
      setTimeout(() => setXrNotice(''), 4000);
      return;
    }
    const arSupported = await navigator.xr.isSessionSupported('immersive-ar').catch(() => false);
    const vrSupported = await navigator.xr.isSessionSupported('immersive-vr').catch(() => false);
    if (!arSupported && !vrSupported) {
      setXrNotice('No AR/VR headset or ARCore device detected on this machine.');
      setTimeout(() => setXrNotice(''), 4000);
      return;
    }
    setXrNotice(arSupported ? 'AR session ready on compatible mobile device.' : 'VR session ready on headset.');
    setTimeout(() => setXrNotice(''), 3500);
  };

  const mergedTelemetry = useMemo(() => {
    if (!activeFault) return telemetry;
    return {
      status: activeFault.errorCode,
      isFault: true,
      metrics: [
        ...activeFault.telemetryOverride,
        ...telemetry.metrics.slice(2)
      ]
    };
  }, [telemetry, activeFault]);

  return (
    <div className="viewport-canvas-wrap">
      {/* Live Instrument Telemetry HUD (Top-Left) */}
      <div className={`telemetry-hud ${mergedTelemetry.isFault ? 'fault-mode' : ''}`} aria-label="Live telemetry">
        <div className="telemetry-header">
          <span className={`sim-dot ${mergedTelemetry.isFault ? 'fault' : isRunning ? 'live' : ''}`} />
          <span className="telemetry-status">{mergedTelemetry.status}</span>
          <span className="sim-disclaimer-tag">SIMULATED</span>
        </div>
        <div className="telemetry-grid">
          {mergedTelemetry.metrics.map((m) => (
            <div key={m.label} className="telemetry-cell">
              <span className="telemetry-label">{m.label}</span>
              <span className="telemetry-val">{m.value}</span>
            </div>
          ))}
        </div>
        {activeFault && (
          <div className="fault-symptom-note">{activeFault.symptomSummary}</div>
        )}
      </div>

      {/* Top-Right Studio, Fault, Flow, Audio & Cutaway Controls */}
      <div className="viewport-overlay-toggles">
        <button
          type="button"
          className={`overlay-pill-btn ${isRunning ? 'active' : ''}`}
          onClick={() => setIsRunning((v) => !v)}
          title="Start or pause real-time mechanical simulation"
        >
          {isRunning ? <Pause size={13} /> : <Play size={13} />}
          <span>{isRunning ? 'Running' : 'Run Cycle'}</span>
        </button>

        <div className="overlay-slider-pill" title="Adjust operating speed / RPM">
          <span>Speed</span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={simSpeed}
            onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
          />
        </div>

        <div className="overlay-slider-pill" title="Slice open outer housing in real time">
          <Scissors size={13} />
          <span>Cutaway</span>
          <input
            type="range"
            min="0"
            max="100"
            step="2"
            value={cutawayPct}
            onChange={(e) => setCutawayPct(parseInt(e.target.value, 10))}
          />
        </div>

        <div className="overlay-select-pill" title="Simulate a real mechanical or electrical fault">
          <AlertOctagon size={13} />
          <select
            value={selectedFaultId}
            onChange={(e) => handleFaultChange(e.target.value)}
            aria-label="Simulate appliance fault"
          >
            <option value="">Normal Operation</option>
            {faults.map((f) => (
              <option key={f.id} value={f.id}>
                Fault: {f.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className={`overlay-pill-btn ${showFlows ? 'active' : ''}`}
          onClick={() => setShowFlows((v) => !v)}
          title="Toggle 3D fluid, thermal, and electrical flow particles"
        >
          <Droplets size={13} />
          <span>Flow</span>
        </button>

        <button
          type="button"
          className={`overlay-pill-btn ${soundEnabled ? 'active' : ''}`}
          onClick={handleToggleSound}
          title="Toggle procedural mechanical acoustics"
        >
          {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          <span>Audio</span>
        </button>

        <button
          type="button"
          className={`overlay-pill-btn ${xrayMode ? 'active' : ''}`}
          onClick={() => setXrayMode((v) => !v)}
          title="Make outer cabinet translucent"
        >
          X-Ray
        </button>

        <button
          type="button"
          className={`overlay-pill-btn ${wireframeMode ? 'active' : ''}`}
          onClick={() => setWireframeMode((v) => !v)}
          title="Toggle CAD wireframe"
        >
          Wireframe
        </button>

        <button
          type="button"
          className={`overlay-pill-btn ${tourActive ? 'active' : ''}`}
          onClick={onToggleTour}
          title="Auto-guided hierarchical disassembly tour"
        >
          <Compass size={13} />
          <span>{tourActive ? 'Stop Tour' : 'Guided Tour'}</span>
        </button>

        <button
          type="button"
          className={`overlay-pill-btn ${studioBright ? 'active' : ''}`}
          onClick={() => setStudioBright((v) => !v)}
          title="Switch between Dark Lab and Bright Product Studio"
        >
          {studioBright ? <Sun size={13} /> : <Moon size={13} />}
          <span>{studioBright ? 'Studio Light' : 'Dark Lab'}</span>
        </button>

        <button
          type="button"
          className="overlay-pill-btn"
          onClick={handleWebXR}
          title="Check WebXR AR/VR headset support"
        >
          <Glasses size={13} />
          <span>XR</span>
        </button>
      </div>

      {xrNotice && <div className="xr-toast-banner">{xrNotice}</div>}

      <Canvas
        shadows
        camera={{ position: [1.38, 0.78, 1.72], fov: 40 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          localClippingEnabled: true,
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
          <ApplianceSceneContent
            {...props}
            categorySlug={categorySlug}
            studioBright={studioBright}
            xrayMode={xrayMode}
            wireframeMode={wireframeMode}
            showFlows={showFlows}
            activeFault={activeFault}
            isRunning={isRunning}
            simSpeed={simSpeed}
            cutawayPct={cutawayPct}
            onTelemetryTick={setTelemetry}
          />
        </React.Suspense>
      </Canvas>
      <div className="viewport-controls-hint">
        Left-drag: Rotate • Right-drag: Pan • Scroll: Zoom • Click: Select • Double-click: Focus
      </div>
    </div>
  );
}
