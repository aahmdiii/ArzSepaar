import apiService from '@merchant/core/services/index';
import {CreateWithPassword, ParamsId} from '@merchant/core/models';

export const getShops = {
  useGetProfile: () => apiService.get('profile/'),
  useGetShops: () => apiService.get('shops/'),
  useUpdateShopActive: ({ id }: ParamsId) => apiService.post(`/shops/${id}/default/`),
  useCreateShop: ({ payload }: CreateWithPassword) => apiService.post('/shops/create-with-password/', payload)
};
