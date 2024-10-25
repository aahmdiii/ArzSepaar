import apiService from '@merchant/core/services';
import {Params, ParamsId, ParamsResolve} from '@merchant/core/models';

export const SHOP_URL = 'shops/';

export const transactions = {
  useGetPayments: ({ id, params }: Params) =>
    apiService.get(SHOP_URL + id + '/payments/?ordering=-created_at', { params }),
  useGetPaymentsForExport: ({ id, params }: Params) =>
    apiService.get(SHOP_URL + id + '/payments-export/?ordering=-created_at', { params }),
  useGetConversions: ({ id, params }: Params) =>
    apiService.get(SHOP_URL + id + '/conversions/?ordering=-created_at', { params }),
  useGetWithdrawals: ({ id, params }: Params) =>
    apiService.get(SHOP_URL + id + '/withdrawals/?ordering=-created_at', { params }),
  useGetCurrenciesShop: ({ id }: ParamsId) =>
    apiService.get(SHOP_URL + id + '/currencies/?ordering=-created_at&limit=99'),
  usePostResolve: ({ params }: ParamsResolve) =>
    apiService.post(`${SHOP_URL}${params.shopId}/payments/${params.id}/resolve/`),
};
