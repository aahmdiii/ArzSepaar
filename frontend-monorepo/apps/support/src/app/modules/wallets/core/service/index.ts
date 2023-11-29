import apiService from '../../../../../core/services';

type Params = {
  limit?: number;
  offset?: number;
  address__icontains?: string;
  status?: string;
  shop?: string | null;
};

type Id = {
  id?: string | number;
};
export const GET_WALLETS = 'shop-wallets/';
export const walletApi = {
  useWalletsApi: (params: Params) => {
    return apiService.get(`${GET_WALLETS}`, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    });
  },
  useAccept: ({ id }: Id) => apiService.post(`${GET_WALLETS}${id}/approve/`),
  useReject: ({ id }: Id) => apiService.post(`${GET_WALLETS}${id}/disapprove/`),
};
