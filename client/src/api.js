import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getTopics = () => api.get('/topics').then(r => r.data);
export const createTopic = (data) => api.post('/topics', data).then(r => r.data);
export const bulkCreateTopics = (topics) => api.post('/topics/bulk', { topics }).then(r => r.data);
export const updateTopic = (id, data) => api.put(`/topics/${id}`, data).then(r => r.data);
export const deleteTopic = (id) => api.delete(`/topics/${id}`).then(r => r.data);

export const getPosts = (params) => api.get('/posts', { params }).then(r => r.data);
export const getPost = (id) => api.get(`/posts/${id}`).then(r => r.data);

export const getSettings = () => api.get('/settings').then(r => r.data);
export const updateSettings = (data) => api.put('/settings', data).then(r => r.data);

export const triggerGenerate = () => api.post('/generate').then(r => r.data);
