import apiService from '../../../../../core/services';

export const GET_CURRENCIES = 'currencies/';

type ApiRequestOptions = {
  limit?: number,
  offset?: number,
  network__name__icontains?: string,
  name__icontains?: string,
};

type Params = {
  id: string;
};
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
};
