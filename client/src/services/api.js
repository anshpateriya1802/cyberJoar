import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

// ─── Data Points ───
export const fetchDataPoints = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.source) params.append('source', filters.source);
  if (filters.category) params.append('category', filters.category);
  if (filters.search) params.append('search', filters.search);

  const { data } = await api.get(`/datapoints?${params.toString()}`);
  return data;
};

export const fetchDataPointStats = async () => {
  const { data } = await api.get('/datapoints/stats');
  return data;
};

export const deleteDataPoint = async (id) => {
  const { data } = await api.delete(`/datapoints/${id}`);
  return data;
};

// ─── Upload ───
export const uploadCSV = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post('/upload/csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });
  return data;
};

export const uploadJSON = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post('/upload/json', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });
  return data;
};

export const uploadImage = async (file, metadata = {}, onProgress) => {
  const formData = new FormData();
  formData.append('image', file);
  if (metadata.title) formData.append('title', metadata.title);
  if (metadata.description) formData.append('description', metadata.description);
  if (metadata.latitude) formData.append('latitude', metadata.latitude);
  if (metadata.longitude) formData.append('longitude', metadata.longitude);
  if (metadata.category) formData.append('category', metadata.category);

  const { data } = await api.post('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });
  return data;
};

export default api;
