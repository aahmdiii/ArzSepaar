import apiService from '../../../../../core/services';
import { Params, ApiRequestOptions } from '../model';

export const GET_TRANSACTIONS = 'transactions/';

export const transactionApi = {
  useTransactionApi: (params: ApiRequestOptions) => {
    return apiService.get(GET_TRANSACTIONS, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    });
  },
  useTransactionsApiWithId: ({ id }: Params) => {
    return apiService.get(`${GET_TRANSACTIONS}${id}/`);
  },
  useGetCurrenciesShop: () =>
    apiService.get(`currencies/?ordering=-created_at&limit=99`),
};
