import { api } from '../../lib/api.js';

export const stopApi = {
  async listStops(tripId) {
    const res = await api.get(`/trips/${tripId}/stops`);
    return res.data.data.stops;
  },

  async createStop(tripId, payload) {
    const res = await api.post(`/trips/${tripId}/stops`, payload);
    return res.data.data.stop;
  },

  async updateStop(tripId, stopId, payload) {
    const res = await api.patch(`/trips/${tripId}/stops/${stopId}`, payload);
    return res.data.data.stop;
  },

  async deleteStop(tripId, stopId) {
    await api.delete(`/trips/${tripId}/stops/${stopId}`);
  },

  async reorderStops(tripId, orderedStopIds) {
    const res = await api.patch(`/trips/${tripId}/stops/reorder`, { orderedStopIds });
    return res.data.data.stops;
  }
};
