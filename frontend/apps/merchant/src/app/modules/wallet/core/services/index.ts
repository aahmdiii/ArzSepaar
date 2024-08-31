import apiService from '../../../../../core/services/index';

export const SHOP_URL = 'shops/';

type Params = {
  id: string;
};

export type ParamsWithdrawal = {
  id?: string;
  body: {
    address: string,
    amount: number,
    currency: string,
    note: string,
    token: string,
  }
};

export type ParamsConvert = {
  id?: string;
  body: {
    destination_currency: string,
    amount: number,
    currency: string,
  }
};

export const walletApi = {
  useGetEstimatedBalance: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/estimated-balance/'),

  useGetBalanceAvailable: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/balance/'),

  useGetCurrencies: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/currencies/?limit=99'),

  postWithdrawal: (params: ParamsWithdrawal) => {
    return apiService.post(SHOP_URL + params.id + '/withdrawals-with-otp/', params.body)
  },

  postConvert: (params: ParamsConvert) => {
    return apiService.post(SHOP_URL + params.id + '/conversions/', params.body)
  },
};
