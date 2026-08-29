import api from './api';

/**
 * Register a new patient.
 * @param {{ name: string, phone: string, dateOfBirth: string, gender: string, address: string }} data
 * @returns {Promise<Object>} Created patient object (includes id)
 */
export async function registerPatient(data) {
  const response = await api.post('/api/Patients', data);
  return response.data;
}
