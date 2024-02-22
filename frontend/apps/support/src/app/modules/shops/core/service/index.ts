import apiService from '../../../../../core/services';
import {
  Params,
  ShopsApiRequestOptions,
  Payload,
  ParamsWalletAndIP,
  IParamsShop,
} from '../model';

export const GET_SHOPS = 'shops/';
export const GET_API_KEY = 'tokens/';
export const CREATE_SHOP_WALLETS = 'shop-wallets/';
export const CREATE_SHOP_IPS = 'shop-ips/';
export const GET_CURRENCIES = 'currencies/';
export const shopsApi = {
  useShopsApi: (params: ShopsApiRequestOptions) =>
    apiService.get(GET_SHOPS, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    }),

  useShopsApiWithId: ({ id }: Params) => apiService.get(GET_SHOPS + id + '/'),

  useUpdateShop: ({id, payload}: IParamsShop) => apiService.patch(GET_SHOPS + id + '/', payload),

  usePostWallets: (payload: Payload) =>
    apiService.post(`${CREATE_SHOP_WALLETS}`, payload),

  usePostIPs: (payload: Payload) =>
    apiService.post(`${CREATE_SHOP_IPS}`, payload),

  usePostApiKey: ({ id }: Params) => {
    return apiService.post(`shops/${id}/${GET_API_KEY}`);
  },

  useApiKeys: (params: ParamsWalletAndIP) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
      },
    };
    return apiService.get(`shops/${params.id}/${GET_API_KEY}`, queryParameters);
  },

  useCurrencies: ({ id }: Params) => {
    return apiService.get(`shops/${id}/${GET_CURRENCIES}?limit=99`);
  },
};
