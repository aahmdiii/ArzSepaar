import apiService from '../../../../../core/services';
import {Params, ShopsApiRequestOptions, Payload, ParamsWalletAndIP} from '../model';

export const GET_SHOPS = 'shops/';
export const GET_WALLETS = 'wallets/';
export const GET_IPS = 'ips/';
export const GET_API_KEY = 'tokens/';

export const shopsApi = {
  useShopsApi: (params: ShopsApiRequestOptions) =>
    apiService.get(GET_SHOPS, {params}),

  useShopsApiWithId: ({id}: Params) => apiService.get(GET_SHOPS + id + '/'),

  useWalletsApi: (params: ParamsWalletAndIP) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
      },
    };
    return apiService.get(`shops/${params.id}/${GET_WALLETS}`, queryParameters)
  },

  useIpsApi: (params: ParamsWalletAndIP) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
      },
    };
    return apiService.get(`shops/${params.id}/${GET_IPS}`, queryParameters)
  },

  usePostWallets: (payload: Payload) =>
    apiService.post(`shops/${payload.id}/${GET_WALLETS}`, payload.body),

  usePostIPs: (payload: Payload) =>
    apiService.post(`shops/${payload.id}/${GET_IPS}`, payload.body),

  usePostApiKey: ({id}: Params) => {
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
};
