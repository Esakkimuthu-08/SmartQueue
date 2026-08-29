import api from './api';

/**
 * Fetch all active bottlenecks from the backend.
 * @returns {Promise<Array>} Array of bottleneck objects
 */
export async function getBottlenecks() {
  const response = await api.get('/api/Dashboard/bottlenecks');
  return response.data;
}

/**
 * Resolve an active bottleneck by ID.
 * @param {number|string} id - The bottleneck ID
 * @returns {Promise<any>} Response from the resolve endpoint
 */
export async function resolveBottleneck(id) {
  const response = await api.post(`/api/Dashboard/bottlenecks/${id}/resolve`);
  return response.data;
}
