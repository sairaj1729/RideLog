import { api } from '../../lib/api.js';

export const expenseApi = {
  async listExpenses(tripId, params = {}) {
    const res = await api.get(`/trips/${tripId}/expenses`, { params });
    return res.data.data.expenses;
  },

  async createExpense(tripId, payload) {
    const res = await api.post(`/trips/${tripId}/expenses`, payload);
    return res.data.data.expense;
  },

  async updateExpense(tripId, expenseId, payload) {
    const res = await api.patch(`/trips/${tripId}/expenses/${expenseId}`, payload);
    return res.data.data.expense;
  },

  async deleteExpense(tripId, expenseId) {
    await api.delete(`/trips/${tripId}/expenses/${expenseId}`);
  },

  async getSummary(tripId) {
    const res = await api.get(`/trips/${tripId}/summary`);
    return res.data.data;
  },

  async getSettlements(tripId) {
    const res = await api.get(`/trips/${tripId}/settlements`);
    return res.data.data;
  }
};
