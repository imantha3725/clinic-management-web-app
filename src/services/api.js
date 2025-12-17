import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const patientService = {
  getAll: () => api.get('/patients'),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
};

export const doctorService = {
  getAll: () => api.get('/doctors'),
  getById: (id) => api.get(`/doctors/${id}`),
  create: (data) => api.post('/doctors', data),
  update: (id, data) => api.put(`/doctors/${id}`, data),
  delete: (id) => api.delete(`/doctors/${id}`),
};

export const appointmentService = {
  getAll: () => api.get('/appointments'),
  create: (data) => api.post('/appointments', data),
  updateStatus: (id, status) => api.put(`/appointments/${id}/status`, { status }),
  delete: (id) => api.delete(`/appointments/${id}`),
};

export const catalogService = {
    // Medicines
    getMedicines: () => api.get('/catalog/medicines'),
    createMedicine: (data) => api.post('/catalog/medicines', data),
    updateMedicine: (id, data) => api.put(`/catalog/medicines/${id}`, data),
    deleteMedicine: (id) => api.delete(`/catalog/medicines/${id}`),

    // Services
    getServices: () => api.get('/catalog/services'),
    createService: (data) => api.post('/catalog/services', data),
    updateService: (id, data) => api.put(`/catalog/services/${id}`, data),
    deleteService: (id) => api.delete(`/catalog/services/${id}`),

    // Doctor Fees
    getDoctorFees: () => api.get('/catalog/doctor-fees'),
    createDoctorFee: (data) => api.post('/catalog/doctor-fees', data),
    updateDoctorFee: (id, data) => api.put(`/catalog/doctor-fees/${id}`, data),
    deleteDoctorFee: (id) => api.delete(`/catalog/doctor-fees/${id}`),
};

export const billingService = {
  getAll: () => api.get('/billing'),
  create: (data) => api.post('/billing', data),
  getMedicines: () => api.get('/billing/medicines'),
  getItems: (id) => api.get(`/billing/${id}/items`),
  updateStatus: (id, status) => api.put(`/billing/${id}/status`, { status }),
};

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;
