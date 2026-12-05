import { describe, it, expect } from 'vitest';
import { indexHierarchy, computeNodeTargetOffset, getBreadcrumbChain } from '../hierarchyEngine.js';
import { diagnoseSymptom } from '../symptomDiagnoser.js';
import { computeTelemetry } from '../simulationEngine.js';

describe('hierarchyEngine', () => {
  const tree = {
    id: 1,
    objectNodeName: 'wm_root',
    name: 'Root',
    parentId: null,
    hierarchyLevel: 0,
    isAssembly: true,
    explodeOffset: [0, 0, 0],
    extractOffset: [0, 0, 0],
    children: [
      {
        id: 2,
        objectNodeName: 'wm_motor_assembly',
        name: 'Motor Assembly',
        parentId: 1,
        hierarchyLevel: 1,
        isAssembly: true,
        explodeOffset: [0, 0, -0.5],
        extractOffset: [0.8, 0, 0],
        children: [
          {
            id: 3,
            objectNodeName: 'wm_rotor',
            name: 'Rotor',
            parentId: 2,
            hierarchyLevel: 2,
            isAssembly: false,
            explodeOffset: [0, 0, -0.3],
            extractOffset: [0, 0, 0],
            children: []
          }
        ]
      }
    ]
  };

  it('indexes nodes by id and objectNodeName and computes breadcrumbs', () => {
    const idx = indexHierarchy(tree);
    expect(idx.allNodes).toHaveLength(3);
    expect(idx.byNodeName.get('wm_rotor').id).toBe(3);
    const chain = getBreadcrumbChain(idx.byId, 3);
    expect(chain.map((n) => n.id)).toEqual([1, 2, 3]);
  });

  it('computes recursive explode & extract offsets', () => {
    const idx = indexHierarchy(tree);
    const motor = idx.byId.get(2);
    const rotor = idx.byId.get(3);
    const expanded = new Set([2]);
    const extracted = new Set([2]);

    expect(computeNodeTargetOffset(motor, expanded, extracted)).toEqual([0.8, 0, 0]);
    expect(computeNodeTargetOffset(rotor, expanded, extracted)).toEqual([0, 0, -0.3]);
  });
});

describe('symptomDiagnoser', () => {
  const nodes = [
    { id: 1, hierarchyLevel: 0, name: 'Root', failureSymptoms: '', commonFailureCauses: '' },
    {
      id: 2,
      hierarchyLevel: 2,
      name: 'Bearings',
      failureSymptoms: 'Deep rumbling roar during high-speed spin; noticeable drum wobble.',
      commonFailureCauses: 'Water leak washing out grease.'
    },
    {
      id: 3,
      hierarchyLevel: 1,
      name: 'Water Pump',
      failureSymptoms: 'Washer stops full of water; drain timeout error.',
      commonFailureCauses: 'Coins jamming impeller.'
    }
  ];

  it('ranks Bearings first for drum wobble during spin', () => {
    const hits = diagnoseSymptom('drum wobble during spin', nodes);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].node.name).toBe('Bearings');
    expect(hits[0].confidencePct).toBeGreaterThanOrEqual(80);
  });
});

describe('simulationEngine', () => {
  it('computes non-zero centrifugal G-force and 3-phase PWM frequency when running', () => {
    const res = computeTelemetry('washing-machine', true, 1.0, 1.0);
    expect(res.status).toBe('HIGH-RPM SPIN');
    expect(res.metrics.find((m) => m.label === 'Drum Speed').value).toBe('1400 RPM');
    expect(res.metrics.find((m) => m.label === '3-Phase PWM').value).toBe('280.0 Hz');
  });
});
