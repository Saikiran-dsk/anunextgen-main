import axios from 'axios';

const api = axios.create({
  baseURL: '/api/mail',
});

// Use interceptors to add token if needed, but Gateway handles TokenRelay
export const mailApi = {
  getMailbox: () => api.get('/me/mailbox').then(res => res.data),
  getFolders: () => api.get('/me/folders').then(res => res.data),
  getMessages: (folder, page = 0, size = 20) => 
    api.get(`/me/folders/${folder}/messages`, { params: { page, size } }).then(res => res.data),
  getMessage: (id) => api.get(`/me/messages/${id}`).then(res => res.data),
  sendMessage: (data) => api.post('/me/messages/send', data),
  markAsRead: (id) => api.patch(`/me/messages/${id}/read`, { read: true }),
  moveMessage: (id, targetFolder) => api.patch(`/me/messages/${id}/move`, { targetFolder }),
  deleteMessage: (id) => api.delete(`/api/mail/me/messages/${id}`),
};
