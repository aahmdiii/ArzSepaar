import apiService from '@support/core/services';

export const GET_SHOPS = 'shops/';

type ShopsApi = {
  limit?: number;
  offset?: number;
};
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
  useShopsApi: (params: ShopsApi) =>
    apiService.get(GET_SHOPS, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    }),
};
