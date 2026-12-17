import axiosClient from './axiosClient.js';

export const studentApi = {
  async getAll(params) {
    const { data } = await axiosClient.get('/students', { params });
    return data;
  },

  async getStats() {
    const { data } = await axiosClient.get('/students/stats');
    return data.data;
  },

  async getById(id) {
    const { data } = await axiosClient.get(`/students/${id}`);
    return data.data;
  },

  async create(payload) {
    const { data } = await axiosClient.post('/students', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await axiosClient.put(`/students/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await axiosClient.delete(`/students/${id}`);
    return data;
  },
};
