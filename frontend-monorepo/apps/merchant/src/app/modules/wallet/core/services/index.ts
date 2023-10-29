import apiService from '../../../../../core/services/index';
import {useMutation} from '@tanstack/react-query';

export const SHOP_URL = 'shops/';

type Params = {
  id: string;
}

export const walletApi = {
  useGetEstimatedBalance: () => useMutation(({id}: Params) => apiService.get(SHOP_URL + id + '/estimated-balance/')),
  useGetBalanceAvailable: () => useMutation(({id}: Params) => apiService.get(SHOP_URL + id + '/balance/')),
}
