import apiService from '../../../../../core/services';

export const GET_CURRENCIES = 'currencies/';

type ApiRequestOptions = {
  limit?: number;
  offset?: number;
};

type Params = {
  id: string;
};
export const currencyApi = {
  useCurrenciesApi: (params: ApiRequestOptions) => {
    return apiService.get(GET_CURRENCIES, {params});
  },
  useCurrenciesWithIDApi: ({id}: Params) => {
    return apiService.get(GET_CURRENCIES + id + '/');
  },
}
