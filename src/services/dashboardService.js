import API from './api';

export const dashboardService = {
  getStats: async () => {
    console.log('[API] GET /dashboard/stats');
    return API.get('/dashboard/stats');
  },

  getChartsData: async () => {
    console.log('[API] GET /dashboard/charts');
    return API.get('/dashboard/charts');
  },

  getRecentActivity: async () => {
    console.log('[API] GET /dashboard/recent-activity');
    return API.get('/dashboard/recent-activity');
  }
};

export default dashboardService;
