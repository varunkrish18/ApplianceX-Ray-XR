import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const FLOW_PATHS_BY_CATEGORY = {
  'washing-machine': [
    {
      id: 'wm_drain_water',
      color: '#38bdf8',
      points: [
        [0.0, -0.25, 0.02],
        [0.05, -0.32, 0.08],
        [0.14, -0.34, 0.15],
        [0.21, -0.31, 0.16],
        [0.23, -0.18, 0.14]
      ],
      count: 14,
      speed: 0.45
    },
    {
      id: 'wm_inverter_pwm',
      color: '#f59e0b',
      points: [
        [0.18, 0.29, 0.08],
        [0.23, 0.12, -0.05],
        [0.20, -0.02, -0.16],
        [0.07, 0.04, -0.21]
      ],
      count: 10,
      speed: 0.75
    }
  ],
  refrigerator: [
    {
      id: 'rf_hot_gas',
      color: '#f97316',
      points: [
        [-0.08, -0.52, -0.16],
        [0.04, -0.57, -0.18],
        [0.12, -0.57, 0.14],
        [0.20, -0.57, -0.18],
        [0.24, -0.45, -0.18]
      ],
      count: 14,
      speed: 0.42
    },
    {
      id: 'rf_cold_evap',
      color: '#22d3ee',
      points: [
        [0.24, -0.38, -0.19],
        [0.08, -0.29, -0.20],
        [-0.14, -0.29, -0.20],
        [-0.14, -0.46, -0.16]
      ],
      count: 14,
      speed: 0.38
    }
  ],
  television: [
    {
      id: 'tv_video_bus',
      color: '#38bdf8',
      points: [
        [0.40, 0.0, -0.03],
        [0.26, 0.0, -0.03],
        [0.0, -0.22, -0.03],
        [0.0, -0.28, 0.012],
        [0.0, 0.06, 0.016]
      ],
      count: 12,
      speed: 0.7
    }
  ],
  'air-conditioner': [
    {
      id: 'ac_cool_airflow',
      color: '#38bdf8',
      points: [
        [0.0, 0.08, 0.14],
        [0.0, 0.05, 0.04],
        [0.0, -0.04, -0.03],
        [0.0, -0.11, 0.10],
        [0.0, -0.24, 0.28]
      ],
      count: 16,
      speed: 0.55
    }
  ]
};

function FlowStream({ points, color, count, speed, isRunning, simSpeed }) {
  const meshRefs = useRef([]);
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))),
    [points]
  );

  useFrame(({ clock }) => {
    if (!isRunning) return;
    const tBase = clock.getElapsedTime() * speed * (0.4 + simSpeed * 1.1);
    for (let i = 0; i < count; i++) {
      const m = meshRefs.current[i];
      if (!m) continue;
      const u = (tBase + i / count) % 1;
      const pos = curve.getPointAt(u);
      m.position.copy(pos);
    }
  });

  return (
    <group>
      {Array.from({ length: count }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.0085, 8, 8]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function FlowParticles3D({ categorySlug, visible, isRunning, simSpeed }) {
  const streams = FLOW_PATHS_BY_CATEGORY[categorySlug] || [];
  if (!visible || !streams.length) return null;

  return (
    <group>
      {streams.map((s) => (
        <FlowStream
          key={s.id}
          points={s.points}
          color={s.color}
          count={s.count}
          speed={s.speed}
          isRunning={isRunning}
          simSpeed={simSpeed}
        />
      ))}
    </group>
  );
}
