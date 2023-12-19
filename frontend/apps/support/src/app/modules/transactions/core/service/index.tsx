import apiService from '../../../../../core/services';
import { Params } from '../model';

export const GET_TRANSACTIONS = 'transactions/';

type ApiRequestOptions = {
  limit?: number;
  offset?: number;
  transaction_hash?: string;
  type?: string;
  transaction_request__preliminary_transaction__shop?: string | null;
  created_at__gt?: string;
  created_at__lt?: string;
};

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
};
