import apiService from '../../../../../core/services';
import {Params, Id} from '@support/app/modules/ips/core/model';

export const GET_IPS = 'shop-ips/';
export const ipsApi = {
  useIpApi: (params: Params) => {
    return apiService.get(`${GET_IPS}`, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    });
  },
  useAccept: ({ id }: Id) => apiService.post(`${GET_IPS}${id}/approve/`),
  useReject: ({ id }: Id) => apiService.post(`${GET_IPS}${id}/disapprove/`),
};
