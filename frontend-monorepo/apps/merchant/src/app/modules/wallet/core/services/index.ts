import apiService from '../../../../../core/services/index';

export const SHOP_URL = 'shops/';

type Params = {
  id: string;
};

interface IOptionItem {
  currency_name: string;
  currency_fee: number;
  currency_price: number;
}

export type ParamsWithdrawal = {
  id?: string;
  params: {
    address: string,
    amount: number,
    currency: IOptionItem,
    note: string,
  }
};

export const walletApi = {
  useGetEstimatedBalance: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/estimated-balance/'),

  useGetBalanceAvailable: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/balance/'),

  useGetCurrencies: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/shops-currencies/'),

  postWithdrawal: (params: ParamsWithdrawal) => {
    const queryParameters = {
      params: {
        address: params.params.address,
        amount: params.params.amount,
        currency: params.params.currency,
        note: params.params.currency,
        limit: params.params.note,
      },
    };
    return apiService.post(SHOP_URL + params.id + '/withdrawals/', queryParameters)
  },
};
