import apiService from '@merchant/core/services';
import { Params } from '@merchant/core/models';
import {Generate} from '@merchant/app/modules/invoice/core/model';

export const SHOP_URL = 'shops/';

export const payment = {
  useGetCurrenciesShop: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/shops-currencies/?ordering=-created_at/'),

  useGenerateInvoice: ({ id, payload }: Generate) =>
    apiService.post(SHOP_URL + id + '/generate-invoice/', payload),
};
