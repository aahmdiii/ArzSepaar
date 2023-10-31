import apiService from '../../../../../core/services/index';

export const SHOP_URL = 'shops/';

type Params = {
  id: string;
};

export const walletApi = {
  useGetEstimatedBalance: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/estimated-balance/'),

  useGetBalanceAvailable: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/balance/'),
};
