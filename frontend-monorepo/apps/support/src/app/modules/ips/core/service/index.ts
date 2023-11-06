import apiService from '../../../../../core/services';

type Params = {
  limit?: number,
  offset?: number,
  address__icontains?: string,
  status?: string,
}
export const GET_IPS = 'shop-ips/';
export const ipsApi = {
  useIpApi: (params: Params) => {
    return apiService.get(`${GET_IPS}`, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    })
  },
};
