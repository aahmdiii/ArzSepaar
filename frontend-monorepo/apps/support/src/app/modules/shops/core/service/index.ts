import apiService from '../../../../../core/services';
import {useMutation} from '@tanstack/react-query';
import {Params, ShopsApiRequestOptions, Payload} from '../model';

export const GET_SHOPS = 'shops/';
export const GET_WALLETS = 'wallets/';
export const GET_IPS = 'ips/';

export const shopsApi = {
  useShopsApi: (params: ShopsApiRequestOptions) => {
    return apiService.get(GET_SHOPS, {params});
  },
  useShopsApiWithId: ({id}: Params) => {
    return apiService.get(GET_SHOPS + id + '/');
  },
  useWalletsApi: ({id}: Params) => {
    return apiService.get(`shops/${id}/${GET_WALLETS}`);
  },
  useIpsApi: ({id}: Params) => {
    return apiService.get(`shops/${id}/${GET_IPS}`);
  },
  usePostWallets: () => useMutation((payload: Payload) => apiService.post(`shops/${payload.id}/${GET_WALLETS}`, payload.body)),
  usePostIPs: () => useMutation((payload: Payload) => apiService.post(`shops/${payload.id}/${GET_IPS}`, payload.body)),
};
