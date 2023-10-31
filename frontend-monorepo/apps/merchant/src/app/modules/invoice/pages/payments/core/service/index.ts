import apiService from '@merchant/core/services';
import {useMutation} from '@tanstack/react-query';
import {Params} from '@merchant/core/models';
import {Generate} from '../model';

export const SHOP_URL = 'shops/';

export const payment = {
  useGetCurrenciesShop: () => useMutation(({id}: Params) => apiService.get(SHOP_URL + id + '/shops-currencies/?ordering=-created_at/'), {
    onSuccess: ({data}) => data
  }),
  useGenerateInvoice: () => useMutation(({id, payload}: Generate) => apiService.post(SHOP_URL + id + '/generate-invoice/', payload), {
    onSuccess: (data) => data
  })
}
