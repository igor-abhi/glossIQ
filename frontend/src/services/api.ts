import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-user-id': 'demo-user'
  }
});

// Glossary API
export const glossaryAPI = {
  getAllTerms: () => api.get('/glossary/terms'),
  getTermById: (id: string) => api.get(`/glossary/terms/${id}`),
  createTerm: (data: any) => api.post('/glossary/terms', data),
  importTerms: (data: any[]) => api.post('/glossary/import', data),
  updateTerm: (id: string, data: any) => api.put(`/glossary/terms/${id}`, data),
  getStats: () => api.get('/glossary/stats'),
  getAuditTrail: (limit: number = 50) => api.get(`/glossary/audit-trail?limit=${limit}`)
};

// Conflict Detection API
export const conflictAPI = {
  detectConflicts: () => api.post('/conflicts/detect'),
  getPendingConflicts: () => api.get('/conflicts/pending'),
  getConflictById: (id: string) => api.get(`/conflicts/${id}`)
};

// Recommendation API
export const recommendationAPI = {
  generateRecommendation: (conflictId: string) =>
    api.post(`/recommendations/generate/${conflictId}`),
  getPendingRecommendations: () => api.get('/recommendations/pending'),
  approveRecommendation: (id: string, editedDefinition?: string) =>
    api.post(`/recommendations/${id}/approve`, { editedDefinition }),
  rejectRecommendation: (id: string, reason: string) =>
    api.post(`/recommendations/${id}/reject`, { reason })
};

export default api;
