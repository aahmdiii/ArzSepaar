import apiService from '../../../../../core/services';
import { useMutation } from '@tanstack/react-query';
import { Params, ShopsApiRequestOptions, Payload } from '../model';

export const GET_SHOPS = 'shops/';
export const GET_WALLETS = 'wallets/';
export const GET_IPS = 'ips/';

export const shopsApi = {
  useShopsApi: (params: ShopsApiRequestOptions) =>
    apiService.get(GET_SHOPS, { params }),

  useShopsApiWithId: ({ id }: Params) => apiService.get(GET_SHOPS + id + '/'),

  useWalletsApi: ({ id }: Params) =>
    apiService.get(`shops/${id}/${GET_WALLETS}`),

  useIpsApi: ({ id }: Params) => apiService.get(`shops/${id}/${GET_IPS}`),

  usePostWallets: (payload: Payload) =>
    apiService.post(`shops/${payload.id}/${GET_WALLETS}`, payload.body),

  usePostIPs: (payload: Payload) =>
    apiService.post(`shops/${payload.id}/${GET_IPS}`, payload.body),
};
