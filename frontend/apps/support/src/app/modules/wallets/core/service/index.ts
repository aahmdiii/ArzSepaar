import apiService from '../../../../../core/services';
import { Params } from '@support/app/modules/wallets/core/model';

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
};
