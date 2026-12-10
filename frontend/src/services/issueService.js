import api from './api';

export const issueService = {
  getAll: async (filters = {}) => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) params[k] = v;
    });
    const res = await api.get('/issues', { params });
    return res.data;
  },
  getById: async (id) => (await api.get(`/issues/${id}`)).data,
  create: async (payload) => (await api.post('/issues', payload)).data,
  assign: async (id, developerId) => (await api.patch(`/issues/${id}/assign`, { developerId })).data,
  accept: async (id) => (await api.patch(`/issues/${id}/accept`)).data,
  reject: async (id, reason) => (await api.patch(`/issues/${id}/reject`, { reason })).data,
  updateStatus: async (id, status, resolutionNotes) =>
    (await api.patch(`/issues/${id}/status`, { status, resolutionNotes })).data,
  updatePriority: async (id, priority) => (await api.patch(`/issues/${id}/priority`, { priority })).data,
  reopen: async (id, reason) => (await api.patch(`/issues/${id}/reopen`, { reason })).data,
  getComments: async (id) => (await api.get(`/issues/${id}/comments`)).data,
  addComment: async (id, content) => (await api.post(`/issues/${id}/comments`, { content })).data,
  getHistory: async (id) => (await api.get(`/issues/${id}/history`)).data,
  getAttachments: async (id) => (await api.get(`/issues/${id}/attachments`)).data,
  uploadAttachment: async (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post(`/issues/${id}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  downloadAttachment: async (attachmentId, fileName) => {
    const res = await api.get(`/attachments/${attachmentId}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};