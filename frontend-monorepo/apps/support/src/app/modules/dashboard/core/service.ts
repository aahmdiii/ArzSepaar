import apiService from '@support/core/services';

export const dashboardApi = {
  dailyDepositApi: () => {
    return apiService.get('/daily-deposit-stats/');
  },
  dailyNetworkApi: () => {
    return apiService.get('/daily-network-stats/');
  },
  monthlyBalanceApi: () => {
    return apiService.get('/monthly-balance-stats/?ordering=-created_at/');
  },
};
