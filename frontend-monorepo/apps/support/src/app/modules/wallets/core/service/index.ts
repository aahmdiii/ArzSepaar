import apiService from '../../../../../core/services';

type Params = {
  limit?: number,
  offset?: number,
  address__icontains?: string,
  status?: string,
}
export const GET_WALLETS = 'shop-wallets/';
export const walletApi = {
  useWalletsApi: (params: Params) => {
    return apiService.get(`${GET_WALLETS}`, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    })
  },
};
