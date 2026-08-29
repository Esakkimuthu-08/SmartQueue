import api from './api';

/**
 * Register a new doctor.
 * @param {{ name: string, specialization: string, phone: string, email: string, departmentId: number }} data
 * @returns {Promise<Object>} 
 */
export async function registerDoctor(data) {
  const response = await api.post('/api/Doctors', data);
  return response.data;
}
