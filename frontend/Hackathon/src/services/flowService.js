import api from './api';

/**
 * Fetch current department flow data (waiting + in-progress counts).
 * @returns {Promise<Array>} Array of department flow objects
 */
export async function getDepartmentFlow() {
  const response = await api.get('/api/Dashboard/flow');
  return response.data;
}
