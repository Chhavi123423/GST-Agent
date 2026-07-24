import API from './api';

export const historyService = {
  getHistory: async (filters = {}) => {
    console.log('[API] GET /history', filters);
    const { search = '', status = 'All', riskLevel = 'All', page = 1, limit = 10 } = filters;
    
    return API.get('/history', {
      params: {
        search,
        status,
        riskLevel,
        page,
        limit
      }
    });
  },

  getHistoryById: async (id) => {
    console.log('[API] GET /results/' + id);
    const response = await API.get(`/results/${id}`);
    if (response.data && response.data.success) {
      return { data: response.data.data };
    }
    return response;
  },

  deleteHistory: async (id) => {
    console.log('[API] DELETE /history/' + id);
    return API.delete(`/history/${id}`);
  },

  addInvoiceRecord: (record) => {
    // Left as a no-op since records are saved dynamically in the SQLite database by the backend
    console.log('Record managed by backend cache layer.');
  }
};

export default historyService;
