/**
 * High-Detail Procedural PBR Material & Tangent-Space Normal Map Engine
 * Synthesizes Sobel normal maps, roughness maps, clearcoat enamel,
 * perforated stainless steel, 3D copper windings, PCB silkscreen, and LED fascia graphics.
 */

import * as THREE from 'three';

const textureCache = new Map();

function makeCanvasTexture(key, size, drawFn, repeatX = 1, repeatY = 1, isColor = false) {
  const cacheKey = `${key}_${repeatX}_${repeatY}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey);
  }
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  textureCache.set(cacheKey, tex);
  return tex;
}

/**
 * Converts a grayscale heightmap canvas into a tangent-space RGB Normal Map using Sobel gradients.
 */
function makeNormalMapFromHeight(key, size, drawHeightFn, strength = 2.5, repeatX = 1, repeatY = 1) {
  const cacheKey = `norm_${key}_${strength}_${repeatX}_${repeatY}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey);
  }

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d');
  drawHeightFn(hCtx, size);
  const src = hCtx.getImageData(0, 0, size, size).data;

  const nCanvas = document.createElement('canvas');
  nCanvas.width = size;
  nCanvas.height = size;
  const nCtx = nCanvas.getContext('2d');
  const outImg = nCtx.createImageData(size, size);
  const dst = outImg.data;

  const sample = (x, y) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return src[(wy * size + wx) * 4] / 255.0;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      dst[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  nCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(nCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(cacheKey, tex);
  return tex;
}

function getBrushedMetalNormal(repeatX = 2, repeatY = 2) {
  return makeNormalMapFromHeight('brushed', 256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      const v = 108 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 1);
    }
  }, 1.4, repeatX, repeatY);
}

function getPolymerMicroStippleNormal() {
  return makeNormalMapFromHeight('stipple', 256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const v = 100 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }, 1.2, 4, 4);
}

function getPerforatedDrumMaps() {
  const map = makeCanvasTexture('drum_perf_color_v2', 512, (ctx, s) => {
    ctx.fillStyle = '#d4dbe3';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(0, y, s, 1);
    }
    const step = 48;
    for (let row = 0; row < s / step; row++) {
      const offsetX = (row % 2) * (step / 2);
      for (let col = 0; col < s / step; col++) {
        const cx = (col * step + offsetX) % s;
        const cy = row * step + step / 2;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 13);
        grad.addColorStop(0, '#10161e');
        grad.addColorStop(0.55, '#1d2530');
        grad.addColorStop(0.75, '#f1f5f9');
        grad.addColorStop(1, '#cfd7e0');
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }
  }, 4, 2, true);

  const normalMap = makeNormalMapFromHeight('drum_perf_norm_v2', 512, (ctx, s) => {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, s, s);
    const step = 48;
    for (let row = 0; row < s / step; row++) {
      const offsetX = (row % 2) * (step / 2);
      for (let col = 0; col < s / step; col++) {
        const cx = (col * step + offsetX) % s;
        const cy = row * step + step / 2;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 14);
        grad.addColorStop(0, '#080808');
        grad.addColorStop(0.65, '#dcdcdc');
        grad.addColorStop(1, '#888888');
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }
  }, 3.6, 4, 2);

  return { map, normalMap };
}

function getCopperWindingMaps() {
  const map = makeCanvasTexture('copper_wire_v2', 256, (ctx, s) => {
    ctx.fillStyle = '#b85420';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 8) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 8);
      grad.addColorStop(0, '#6a280a');
      grad.addColorStop(0.45, '#ec894a');
      grad.addColorStop(0.85, '#c25b24');
      grad.addColorStop(1, '#581f06');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, s, 8);
    }
  }, 3, 3, true);

  const normalMap = makeNormalMapFromHeight('copper_wire_norm_v2', 256, (ctx, s) => {
    ctx.fillStyle = '#404040';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 8) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 8);
      grad.addColorStop(0, '#181818');
      grad.addColorStop(0.5, '#f0f0f0');
      grad.addColorStop(1, '#181818');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, s, 8);
    }
  }, 3.2, 3, 3);

  return { map, normalMap };
}

function getSiliconSteelNormal() {
  return makeNormalMapFromHeight('laminations_norm_v2', 256, (ctx, s) => {
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 5) {
      ctx.fillStyle = '#d4d4d4';
      ctx.fillRect(0, y, s, 3);
      ctx.fillStyle = '#262626';
      ctx.fillRect(0, y + 3, s, 2);
    }
  }, 2.8, 2, 4);
}

function getConcreteMaps() {
  const map = makeCanvasTexture('concrete_v2', 256, (ctx, s) => {
    ctx.fillStyle = '#75797f';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const v = 82 + Math.floor(Math.random() * 75);
      ctx.fillStyle = `rgb(${v},${v},${v + 3})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }, 2, 2, true);

  const normalMap = makeNormalMapFromHeight('concrete_norm_v2', 256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const v = 45 + Math.floor(Math.random() * 165);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }, 2.4, 2, 2);

  return { map, normalMap };
}

function getPcbMaps() {
  const map = makeCanvasTexture('pcb_v2', 512, (ctx, s) => {
    ctx.fillStyle = '#0c4627';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#187a46';
    ctx.lineWidth = 3;
    for (let i = 0; i < 28; i++) {
      const y = 14 + i * 18;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s * 0.35, y);
      ctx.lineTo(s * 0.48, y + 12);
      ctx.lineTo(s, y + 12);
      ctx.stroke();
    }
    // Microcontroller QFP package & SMD passives
    ctx.fillStyle = '#181c22';
    ctx.fillRect(190, 190, 120, 120);
    ctx.fillStyle = '#d4af37';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(196 + i * 9, 182, 5, 8);
      ctx.fillRect(196 + i * 9, 310, 5, 8);
      ctx.fillRect(182, 196 + i * 9, 8, 5);
      ctx.fillRect(310, 196 + i * 9, 8, 5);
    }
    for (let i = 0; i < 55; i++) {
      const x = (i * 73) % (s - 20);
      const y = (i * 47) % (s - 20);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(x, y, 6, 5);
      ctx.fillStyle = '#2b241d';
      ctx.fillRect(x + 6, y, 10, 5);
    }
  }, 1, 1, true);

  return { map };
}

function getLedDisplayTexture() {
  return makeCanvasTexture('led_panel_v2', 512, (ctx, s) => {
    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, s - 16, s - 16);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 124px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('01:25', s * 0.5, s * 0.52);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('40°C   •   1400 RPM   •   SPIN', s * 0.5, s * 0.78);
  }, 1, 1, true);
}

function getAcDisplayTexture() {
  return makeCanvasTexture('ac_led_v1', 256, (ctx, s) => {
    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 104px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('22°C', s * 0.5, s * 0.58);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('COOL  •  AUTO FAN', s * 0.5, s * 0.82);
  }, 1, 1, true);
}

function getDialFasciaTexture() {
  return makeCanvasTexture('dial_fascia_v1', 512, (ctx, s) => {
    ctx.fillStyle = '#141922';
    ctx.fillRect(0, 0, s, s);
    // Subtle brushed horizontal grain
    for (let y = 0; y < s; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, y, s, 1);
    }
    // Printed rotary program ring ticks on left side
    const cx = s * 0.28;
    const cy = s * 0.5;
    const r = s * 0.22;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = i === 0 ? '#38bdf8' : '#cbd5e1';
      ctx.lineWidth = i === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16));
      ctx.stroke();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('COTTON', cx - 35, cy - r - 24);
    ctx.fillText('ECO 40-60', cx - 45, cy + r + 38);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('SPIN / DRAIN', s * 0.58, s * 0.28);
  }, 1, 1, true);
}

function get4kTvScreenTexture() {
  return makeCanvasTexture('tv_4k_hdr_v1', 512, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, s, s);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.35, '#0369a1');
    grad.addColorStop(0.68, '#0ea5e9');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    // Horizon & sun-flare silhouette for realistic 4K HDR demo look
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, s * 0.72);
    ctx.lineTo(s * 0.32, s * 0.54);
    ctx.lineTo(s * 0.62, s * 0.66);
    ctx.lineTo(s, s * 0.48);
    ctx.lineTo(s, s);
    ctx.lineTo(0, s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('4K HDR • 120Hz', s * 0.5, s * 0.88);
  }, 1, 1, true);
}

function getRoughnessNoiseMap(baseMin = 150, baseMax = 215) {
  return makeCanvasTexture(`rough_noise_${baseMin}_${baseMax}`, 256, (ctx, s) => {
    const mid = Math.floor((baseMin + baseMax) * 0.5);
    ctx.fillStyle = `rgb(${mid},${mid},${mid})`;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const w = 4 + Math.random() * 18;
      const h = 4 + Math.random() * 18;
      const v = baseMin + Math.floor(Math.random() * (baseMax - baseMin));
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, w, h);
    }
  }, 2, 2);
}

/**
 * Enhances a cloned GLTF material with tangent-space normal maps, roughness variation, clearcoat, and physical glass.
 */
export function enhanceMaterialForRealism(mat) {
  if (!mat) return mat;
  const name = (mat.name || '').toLowerCase();

  if (name.includes('smokeddoorglass')) {
    return new THREE.MeshPhysicalMaterial({
      name: mat.name,
      color: new THREE.Color('#1a2433'),
      metalness: 0.08,
      roughness: 0.04,
      transparent: true,
      opacity: 0.44,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      ior: 1.52,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  if (name.includes('glass')) {
    return new THREE.MeshPhysicalMaterial({
      name: mat.name,
      color: new THREE.Color('#cce9fa'),
      metalness: 0.04,
      roughness: 0.05,
      transparent: true,
      opacity: 0.30,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      ior: 1.52,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  if (name.includes('led_display')) {
    const tex = getLedDisplayTexture();
    return new THREE.MeshStandardMaterial({
      name: mat.name,
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.1
    });
  }

  if (name.includes('ac_display')) {
    const tex = getAcDisplayTexture();
    return new THREE.MeshStandardMaterial({
      name: mat.name,
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.1
    });
  }

  if (name.includes('dialfascia')) {
    const tex = getDialFasciaTexture();
    return new THREE.MeshPhysicalMaterial({
      name: mat.name,
      map: tex,
      metalness: 0.35,
      roughness: 0.25,
      clearcoat: 0.75,
      clearcoatRoughness: 0.15
    });
  }

  if (name.includes('tv_screenpanel')) {
    const tex = get4kTvScreenTexture();
    return new THREE.MeshPhysicalMaterial({
      name: mat.name,
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.65,
      metalness: 0.05,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0
    });
  }

  if (name.includes('cabinet') || name.includes('enamel')) {
    return new THREE.MeshPhysicalMaterial({
      name: mat.name,
      color: mat.color ? mat.color.clone() : new THREE.Color('#e2e8f0'),
      metalness: 0.20,
      roughness: 0.24,
      roughnessMap: getRoughnessNoiseMap(170, 220),
      clearcoat: 0.92,
      clearcoatRoughness: 0.10,
      normalMap: getBrushedMetalNormal(3, 3),
      normalScale: new THREE.Vector2(0.14, 0.14)
    });
  }

  if (name.includes('stainlesssteel304')) {
    const { map, normalMap } = getPerforatedDrumMaps();
    mat.map = map;
    mat.normalMap = normalMap;
    mat.normalScale = new THREE.Vector2(1.2, 1.2);
    mat.metalness = 0.90;
    mat.roughness = 0.22;
  } else if (name.includes('meshfilter')) {
    const meshNorm = makeNormalMapFromHeight('nylon_mesh', 128, (ctx, s) => {
      ctx.fillStyle = '#404040';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#d0d0d0';
      ctx.lineWidth = 2;
      for (let i = 0; i < s; i += 8) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    }, 2.2, 8, 6);
    mat.normalMap = meshNorm;
    mat.normalScale = new THREE.Vector2(0.8, 0.8);
    mat.roughness = 0.72;
  } else if (name.includes('wirered') || name.includes('wireblue')) {
    mat.roughness = 0.28;
    mat.metalness = 0.05;
  } else if (name.includes('stainless') || name.includes('brushed') || name.includes('bearing') || name.includes('chrome')) {
    mat.normalMap = getBrushedMetalNormal(2, 2);
    mat.normalScale = new THREE.Vector2(0.35, 0.35);
    mat.metalness = name.includes('chrome') || name.includes('bearing') ? 0.97 : 0.86;
    mat.roughness = name.includes('chrome') || name.includes('bearing') ? 0.10 : 0.24;
  } else if (name.includes('copper')) {
    const { map, normalMap } = getCopperWindingMaps();
    mat.map = map;
    mat.normalMap = normalMap;
    mat.normalScale = new THREE.Vector2(1.1, 1.1);
    mat.metalness = 0.90;
    mat.roughness = 0.22;
  } else if (name.includes('siliconsteel')) {
    mat.normalMap = getSiliconSteelNormal();
    mat.normalScale = new THREE.Vector2(0.9, 0.9);
    mat.metalness = 0.78;
    mat.roughness = 0.34;
  } else if (name.includes('concrete')) {
    const { map, normalMap } = getConcreteMaps();
    mat.map = map;
    mat.normalMap = normalMap;
    mat.normalScale = new THREE.Vector2(1.0, 1.0);
    mat.metalness = 0.0;
    mat.roughness = 0.94;
  } else if (name.includes('pcb')) {
    const { map } = getPcbMaps();
    mat.map = map;
    mat.metalness = 0.25;
    mat.roughness = 0.35;
  } else if (name.includes('aluminum') || name.includes('alu')) {
    mat.normalMap = getBrushedMetalNormal(2, 2);
    mat.normalScale = new THREE.Vector2(0.3, 0.3);
    mat.metalness = 0.84;
    mat.roughness = 0.28;
  } else if (name.includes('darkabs') || name.includes('pumppolymer') || name.includes('rubber') || name.includes('epdm')) {
    mat.normalMap = getPolymerMicroStippleNormal();
    mat.normalScale = new THREE.Vector2(0.45, 0.45);
    mat.metalness = 0.04;
    mat.roughness = name.includes('rubber') || name.includes('epdm') ? 0.88 : 0.48;
  } else if (name.includes('polypropylenetub') || name.includes('whiteliner')) {
    mat.roughness = 0.26;
    mat.metalness = 0.08;
    mat.depthWrite = false;
  }

  mat.needsUpdate = true;
  return mat;
}
