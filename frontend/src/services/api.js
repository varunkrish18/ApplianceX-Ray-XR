const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const FORCE_STATIC = import.meta.env.VITE_STATIC_DEMO === 'true';
const BASE_URL = import.meta.env.BASE_URL || '/';

function withBasePath(url) {
  if (!url) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const clean = url.startsWith('/') ? url.slice(1) : url;
  return `${BASE_URL}${clean}`;
}

async function fetchStaticJson(file) {
  const res = await fetch(withBasePath(`data/${file}`));
  if (!res.ok) throw new Error(`Failed to load static data: ${file}`);
  return res.json();
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    let message = `API request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message) message = errBody.message;
      else if (errBody?.error) message = errBody.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }
  return response.json();
}

async function staticSearchModel({ categorySlug, manufacturer, modelNumber }) {
  const categories = await fetchStaticJson('appliances.json');
  const cat = categories.find(
    (c) => c.slug.toLowerCase() === (categorySlug || '').trim().toLowerCase()
  );
  if (!cat) {
    throw new Error(`Unsupported appliance category: ${categorySlug}`);
  }

  let genericAlternativeModel = null;
  if (cat.genericModelId) {
    const explore = await fetchStaticJson(`explore_${cat.genericModelId}.json`);
    genericAlternativeModel = {
      ...explore.model,
      asset: explore.model.asset
        ? { ...explore.model.asset, assetUrl: withBasePath(explore.model.asset.assetUrl) }
        : null
    };
  }

  const rawMfg = (manufacturer || '').trim();
  const rawModel = (modelNumber || '').trim();
  const normMfg = rawMfg.toUpperCase().replace(/[^A-Z0-9]+/g, '');
  const normModel = rawModel.toUpperCase().replace(/[^A-Z0-9]+/g, '');

  const catalogMatch = (cat.exampleModels || []).find(
    (ex) =>
      ex.manufacturer.toUpperCase().replace(/[^A-Z0-9]+/g, '') === normMfg &&
      ex.modelNumber.toUpperCase().replace(/[^A-Z0-9]+/g, '') === normModel
  );

  const targetLabel = `${rawMfg} ${rawModel}`.trim() || `the requested ${cat.name} model`;

  return {
    requestedCategorySlug: cat.slug,
    requestedCategoryName: cat.name,
    requestedManufacturer: catalogMatch ? catalogMatch.manufacturer : rawMfg,
    requestedModelNumber: catalogMatch ? catalogMatch.modelNumber : rawModel,
    catalogRecordFound: Boolean(catalogMatch),
    exact3dModelAvailable: false,
    statusTitle: 'Exact 3D model unavailable',
    statusMessage: catalogMatch
      ? `We recognized ${catalogMatch.manufacturer} ${catalogMatch.modelNumber} (${catalogMatch.label}), but proprietary factory 3D CAD geometry for this exact model number is not installed. You can explore our clearly labelled Generic Educational ${cat.name} 3D assembly below.`
      : `No exact manufacturer 3D CAD asset is available for "${targetLabel}". ApplianceX-Ray XR never substitutes generic geometry under a brand model name. You may launch the clearly labelled Generic Educational ${cat.name} 3D model below.`,
    exactModel: null,
    genericAlternativeModel
  };
}

export const applianceApi = {
  async fetchCategories() {
    if (FORCE_STATIC) return fetchStaticJson('appliances.json');
    try {
      return await requestJson('/appliances');
    } catch {
      return fetchStaticJson('appliances.json');
    }
  },

  async fetchManufacturers() {
    if (FORCE_STATIC) return fetchStaticJson('manufacturers.json');
    try {
      return await requestJson('/manufacturers');
    } catch {
      return fetchStaticJson('manufacturers.json');
    }
  },

  async searchModel(params) {
    if (FORCE_STATIC) return staticSearchModel(params);
    try {
      return await requestJson('/models/search', {
        method: 'POST',
        body: JSON.stringify(params)
      });
    } catch {
      return staticSearchModel(params);
    }
  },

  async fetchExplorationPayload(modelId, requestedManufacturer = '', requestedModelNumber = '') {
    if (FORCE_STATIC) {
      const payload = await fetchStaticJson(`explore_${modelId}.json`);
      if (payload?.model?.asset?.assetUrl) {
        payload.model.asset.assetUrl = withBasePath(payload.model.asset.assetUrl);
      }
      return payload;
    }
    try {
      const params = new URLSearchParams();
      if (requestedManufacturer) params.set('requestedManufacturer', requestedManufacturer);
      if (requestedModelNumber) params.set('requestedModelNumber', requestedModelNumber);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const payload = await requestJson(`/models/${modelId}/explore${qs}`);
      if (payload?.model?.asset?.assetUrl) {
        payload.model.asset.assetUrl = withBasePath(payload.model.asset.assetUrl);
      }
      return payload;
    } catch {
      const payload = await fetchStaticJson(`explore_${modelId}.json`);
      if (payload?.model?.asset?.assetUrl) {
        payload.model.asset.assetUrl = withBasePath(payload.model.asset.assetUrl);
      }
      return payload;
    }
  }
};
