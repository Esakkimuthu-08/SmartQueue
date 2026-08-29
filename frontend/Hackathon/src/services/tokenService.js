import api from './api';

/**
 * Create a queue token for a patient.
 * @param {number} patientId - The patient's ID returned from registration
 * @returns {Promise<{ id: number, tokenNumber: string, patientId: number, patient: null, status: string, createdAt: string }>}
 */
export async function createToken(patientId) {
  const response = await api.post(`/api/Tokens?patientId=${patientId}`);
  return response.data;
}
