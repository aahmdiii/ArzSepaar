import apiService from '../../../../../core/services';
import { ApiRequestOptions, Params } from '@support/app/modules/currencies/core/model';

export const GET_CURRENCIES = 'currencies/';

export const currencyApi = {
  useCurrenciesApi: (params: ApiRequestOptions) =>
    apiService.get(GET_CURRENCIES, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    }),

  useCurrenciesWithIDApi: ({id}: Params) =>
    apiService.get(GET_CURRENCIES + id + '/'),
  patchCurrencyConvertibility: ({ id, convertible }: { id: string; convertible: boolean }) =>
    apiService.patch(GET_CURRENCIES + id + '/', { convertable: convertible }),
};
