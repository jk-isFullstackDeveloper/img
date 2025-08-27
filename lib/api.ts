import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE,
});

export const uploadImage = async (file: File, applyWatermark: boolean = false, watermarkText?: string) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('apply_watermark', applyWatermark.toString());
  if (watermarkText) {
    formData.append('watermark_text', watermarkText);
  }
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const verifyImage = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/verify', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getFingerprints = async () => {
  try {
    const response = await api.get('/fingerprints');
    return response.data;
  } catch (error) {
    console.error('Error fetching fingerprints:', error);
    return [];
  }
};

export const deleteFingerprint = async (id: string) => {
  const response = await api.delete(`/fingerprint/${id}`);
  return response.data;
};