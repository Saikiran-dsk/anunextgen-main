import axios from 'axios';

const API_BASE = '/api/files';

export const editorApiService = {
  getFiles: (userId: number) => axios.get(`${API_BASE}?userId=${userId}`),
  getFile: (id: string) => axios.get(`${API_BASE}/${id}`),
  saveFile: (file: any) => axios.put(`${API_BASE}/${file.id}`, file),
  createFile: (file: any) => axios.post(API_BASE, file),
  deleteFile: (id: string) => axios.delete(`${API_BASE}/${id}`),
  duplicateFile: (id: string) => axios.post(`${API_BASE}/${id}/duplicate`),
  getRecentFiles: (userId: number) => axios.get(`${API_BASE}/recent?userId=${userId}`),
  searchFiles: (userId: number, q: string) => axios.get(`${API_BASE}/search?userId=${userId}&q=${q}`)
};
