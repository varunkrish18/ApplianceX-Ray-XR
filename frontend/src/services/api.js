const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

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

export const applianceApi = {
  checkHealth() {
    return requestJson('/health');
  },

  fetchCategories() {
    return requestJson('/appliances');
  },

  fetchManufacturers() {
    return requestJson('/manufacturers');
  },

  searchModel({ categorySlug, manufacturer, modelNumber }) {
    return requestJson('/models/search', {
      method: 'POST',
      body: JSON.stringify({ categorySlug, manufacturer, modelNumber })
    });
  },

  fetchExplorationPayload(modelId, requestedManufacturer = '', requestedModelNumber = '') {
    const params = new URLSearchParams();
    if (requestedManufacturer) params.set('requestedManufacturer', requestedManufacturer);
    if (requestedModelNumber) params.set('requestedModelNumber', requestedModelNumber);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return requestJson(`/models/${modelId}/explore${qs}`);
  }
};
