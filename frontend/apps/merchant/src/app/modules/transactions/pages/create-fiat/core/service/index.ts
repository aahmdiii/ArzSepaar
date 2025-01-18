import apiService from '@merchant/core/services';
import { Params } from '@merchant/core/models';
import {Generate} from '@merchant/app/modules/payment-tools/core/model';

export const SHOP_URL = 'shops/';

export const fiatService = {
  useGetCurrenciesShop: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/currencies/?ordering=-created_at&limit=99'),

  useGetCountry: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/fiat-payments/countries/'),

  useGenerateInvoice: ({ id, payload }: Generate) =>
    apiService.post(SHOP_URL + id + '/fiat-payments/', payload),
};
