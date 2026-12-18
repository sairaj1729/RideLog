import { api } from '../../lib/api.js';

export const tripApi = {
  async getDashboardSummary() {
    const res = await api.get('/dashboard/summary');
    return res.data.data;
  },

  async listTrips(params = {}) {
    const res = await api.get('/trips', { params });
    return res.data.data;
  },

  async getTrip(tripId) {
    const res = await api.get(`/trips/${tripId}`);
    return res.data.data.trip;
  },

  async createTrip(payload) {
    const res = await api.post('/trips', payload);
    return res.data.data.trip;
  },

  async updateTrip(tripId, payload) {
    const res = await api.patch(`/trips/${tripId}`, payload);
    return res.data.data.trip;
  },

  async deleteTrip(tripId) {
    await api.delete(`/trips/${tripId}`);
  },

  async addParticipant(tripId, payload) {
    const res = await api.post(`/trips/${tripId}/participants`, payload);
    return res.data.data.trip;
  },

  async removeParticipant(tripId, participantId) {
    const res = await api.delete(`/trips/${tripId}/participants/${participantId}`);
    return res.data.data.trip;
  }
};
