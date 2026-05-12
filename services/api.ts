import axios from 'axios';

const API_URL = 'http://localhost:5058/api';

export interface Patient {
  id?: number;
  name: string;
  age: number;
  gender: string;
  email: string;
  createdAt?: string;
}

export const patientService = {
  getPatients: async () => {
    const response = await axios.get<Patient[]>(`${API_URL}/patients`);
    return response.data;
  },
  createPatient: async (patient: Patient) => {
    const response = await axios.post<Patient>(`${API_URL}/patients`, patient);
    return response.data;
  },
  updatePatient: async (id: number, patient: Patient) => {
    const response = await axios.put<Patient>(`${API_URL}/patients/${id}`, patient);
    return response.data;
  },
  deletePatient: async (id: number) => {
    await axios.delete(`${API_URL}/patients/${id}`);
  }
};
